// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.activity;

import static cn.campus.motion.activity.ActivityDtos.*;
import cn.campus.motion.auth.UserService;
import cn.campus.motion.web.ApiException;
import cn.campus.motion.web.LiyaofeiPage;
import cn.campus.motion.venue.VenueService;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.*;
import java.time.temporal.ChronoUnit;
import java.time.format.DateTimeFormatter;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ActivityService {
    private static final DateTimeFormatter HHMM=DateTimeFormatter.ofPattern("HH:mm");
    private final ActivityMapper activities;
    private final MembershipMapper members;
    private final UserService users;
    private final Clock clock;
    private final ObjectMapper json;
    private final VenueService liyaofeiVenues;
    private static final String LIYAOFEI_ARCHIVED_IDS = "SELECT activity_id FROM liyaofei_activity_archive";
    public ActivityService(ActivityMapper activities,MembershipMapper members,UserService users,Clock clock,ObjectMapper json,VenueService liyaofeiVenues) {
        this.activities=activities;this.members=members;this.users=users;this.clock=clock;this.json=json;this.liyaofeiVenues=liyaofeiVenues;
    }
    private LambdaQueryWrapper<Activity> liyaofeiFilter(String liyaofeiQ,String liyaofeiCategory,String liyaofeiStatus) {
        var liyaofeiWhere=Wrappers.<Activity>lambdaQuery().notInSql(Activity::getId,LIYAOFEI_ARCHIVED_IDS);
        if (liyaofeiQ!=null && !liyaofeiQ.isBlank()) {
            String liyaofeiKeyword=liyaofeiQ.strip();
            liyaofeiWhere.and(w->w.like(Activity::getTitle,liyaofeiKeyword).or().like(Activity::getLocation,liyaofeiKeyword));
        }
        if (liyaofeiCategory!=null) liyaofeiWhere.eq(Activity::getCategory,liyaofeiCategory);
        if (liyaofeiStatus!=null) liyaofeiWhere.eq(Activity::getStatus,liyaofeiStatus);
        return liyaofeiWhere;
    }
    private LambdaQueryWrapper<Activity> liyaofeiOrder(LambdaQueryWrapper<Activity> liyaofeiWhere) {
        return liyaofeiWhere.orderByAsc(Activity::getScheduledDate,Activity::getStartTime,Activity::getId);
    }
    public List<ActivityView> list() {
        return activities.selectList(liyaofeiOrder(liyaofeiFilter(null,null,null))).stream().map(this::view).toList();
    }
    public LiyaofeiPage<ActivityView> liyaofeiPage(String liyaofeiQ,String liyaofeiCategory,String liyaofeiStatus,int liyaofeiPage,int liyaofeiSize) {
        var liyaofeiLimit=LiyaofeiPage.liyaofeiLimit(liyaofeiPage,liyaofeiSize);
        var liyaofeiWhere=liyaofeiFilter(liyaofeiQ,liyaofeiCategory,liyaofeiStatus);
        long liyaofeiTotal=activities.selectCount(liyaofeiWhere);
        var liyaofeiRows=activities.selectList(liyaofeiOrder(liyaofeiWhere).last(liyaofeiLimit)).stream().map(this::view).toList();
        return new LiyaofeiPage<>(liyaofeiRows,liyaofeiTotal,liyaofeiPage,liyaofeiSize);
    }
    public ActivityView detail(String id) { return view(require(id)); }
    public ActivityState state(long owner) {
        var list=members.selectList(Wrappers.<Membership>lambdaQuery().eq(Membership::getUserId,owner)
            .notInSql(Membership::getActivityId,LIYAOFEI_ARCHIVED_IDS));
        return new ActivityState(list.stream().filter(Membership::isJoined).map(Membership::getActivityId).toList(),
                         list.stream().filter(Membership::isFavorite).map(Membership::getActivityId).toList());
    }
    private Activity require(String id) {
        var a=activities.selectById(id);
        if (a==null || activities.liyaofeiArchived(id)>0) throw ApiException.notFound("活动不存在或已移除");
        return a;
    }
    private Activity lock(String id) {
        if (activities.lockId(id)==null) throw ApiException.notFound("活动不存在");
        return require(id);
    }
    private long enrolled(Activity a) {
        return a.getSampleEnrolled()+liyaofeiActualSignups(a.getId());
    }
    private long liyaofeiActualSignups(String liyaofeiId) {
        return members.selectCount(Wrappers.<Membership>lambdaQuery()
              .eq(Membership::getActivityId,liyaofeiId).eq(Membership::isJoined,true));
    }
    @Transactional(isolation=Isolation.READ_COMMITTED) public ActivityState change(long owner,String id,boolean enabled,boolean favorite) {
        users.lock(owner);
        var a=lock(id);
        var m=members.selectOne(Wrappers.<Membership>lambdaQuery().eq(Membership::getUserId,owner).eq(Membership::getActivityId,id));
        if (m==null) { m=new Membership();m.setUserId(owner);m.setActivityId(id); }
        if (favorite) m.setFavorite(enabled);
        else {
            if (enabled && !m.isJoined()) {
                if (!"open".equals(a.getStatus()) || !a.getScheduledDate().atTime(a.getStartTime()).isAfter(LocalDateTime.now(clock)))
                    throw ApiException.conflict("活动未开放或已经开始");
                if (enrolled(a)>=a.getCapacity()) throw ApiException.conflict("活动名额已满");
            }
            m.setJoined(enabled);
        }
        if (m.getId()==null) members.insert(m); else members.updateById(m);
        return state(owner);
    }
    @Transactional(isolation=Isolation.READ_COMMITTED) public ActivityView edit(String id,ActivityUpdate form) {
        var a=lock(id);
        if (form.capacity()<enrolled(a)) throw ApiException.conflict("名额不能少于已报名人数");
        liyaofeiApply(a,form);
        activities.updateById(a);
        return view(a);
    }
    @Transactional(isolation=Isolation.READ_COMMITTED)
    public ActivityView liyaofeiCreate(LiyaofeiActivityCreate liyaofeiForm) {
        if (activities.selectById(liyaofeiForm.id())!=null) throw ApiException.conflict("活动编号已被使用");
        var liyaofeiFields=liyaofeiForm.activity();
        if (liyaofeiFields.venueId()==null || liyaofeiFields.category()==null || liyaofeiFields.description()==null ||
            liyaofeiFields.rules()==null || liyaofeiFields.scheduledDate()==null) throw ApiException.bad("请输入场馆、运动类别、日期、介绍和须知");
        var liyaofeiActivity=new Activity();
        liyaofeiActivity.setId(liyaofeiForm.id());
        liyaofeiApply(liyaofeiActivity,liyaofeiFields);
        activities.insert(liyaofeiActivity);
        return view(liyaofeiActivity);
    }
    @Transactional(isolation=Isolation.READ_COMMITTED)
    public void liyaofeiRemove(String liyaofeiId) {
        var liyaofeiActivity=lock(liyaofeiId);
        if (liyaofeiActivity.getScheduledDate().atTime(liyaofeiActivity.getEndTime()).isAfter(LocalDateTime.now(clock)) &&
            liyaofeiActualSignups(liyaofeiId)>0) throw ApiException.conflict("活动尚未结束且已有账号报名，不能移除");
        activities.liyaofeiArchive(liyaofeiId);
    }
    private void liyaofeiApply(Activity liyaofeiActivity,ActivityUpdate liyaofeiForm) {
        if (!liyaofeiForm.startTime().isBefore(liyaofeiForm.endTime()) ||
            liyaofeiForm.startTime().getSecond()!=0 || liyaofeiForm.endTime().getSecond()!=0 ||
            liyaofeiForm.startTime().getNano()!=0 || liyaofeiForm.endTime().getNano()!=0)
            throw ApiException.bad("请输入分钟级时段，结束时间须晚于开始时间");
        var liyaofeiDate=liyaofeiForm.scheduledDate()==null?liyaofeiActivity.getScheduledDate():liyaofeiForm.scheduledDate();
        if (liyaofeiForm.venueId()!=null || ("open".equals(liyaofeiForm.status()) &&
                liyaofeiDate.atTime(liyaofeiForm.endTime()).isAfter(LocalDateTime.now(clock)))) {
            String liyaofeiVenueId=liyaofeiForm.venueId()==null?liyaofeiActivity.getVenueId():liyaofeiForm.venueId();
            liyaofeiVenues.lock(liyaofeiVenueId);
            liyaofeiActivity.setVenueId(liyaofeiVenueId);
        }
        if (liyaofeiForm.category()!=null && !liyaofeiForm.category().equals(liyaofeiActivity.getCategory())) {
            liyaofeiActivity.setCategory(liyaofeiForm.category());
            liyaofeiActivity.setImagePath(switch (liyaofeiForm.category()) {
                case "篮球" -> "images/basketball.svg";
                case "羽毛球" -> "images/badminton.svg";
                case "健身" -> "images/gym.svg";
                default -> "images/running.svg";
            });
        }
        if (liyaofeiForm.description()!=null) {
            if (liyaofeiForm.description().isBlank()) throw ApiException.bad("活动介绍不能为空");
            liyaofeiActivity.setDescription(liyaofeiForm.description().strip());
        }
        if (liyaofeiForm.rules()!=null) try {
            liyaofeiActivity.setRules(json.writeValueAsString(liyaofeiForm.rules().stream().map(String::strip).toList()));
        } catch (JsonProcessingException liyaofeiError) { throw new IllegalStateException(liyaofeiError); }
        liyaofeiActivity.setTitle(liyaofeiForm.title().strip());liyaofeiActivity.setLocation(liyaofeiForm.location().strip());
        liyaofeiActivity.setCapacity(liyaofeiForm.capacity());liyaofeiActivity.setStatus(liyaofeiForm.status());
        liyaofeiActivity.setStartTime(liyaofeiForm.startTime());liyaofeiActivity.setEndTime(liyaofeiForm.endTime());
        if (liyaofeiForm.scheduledDate()!=null) liyaofeiActivity.setScheduledDate(liyaofeiForm.scheduledDate());
    }
    private ActivityView view(Activity a) {
        try {
            return new ActivityView(a.getId(),a.getVenueId(),a.getTitle(),a.getCategory(),a.getImagePath(),a.getLocation(),a.getScheduledDate(),
                ChronoUnit.DAYS.between(LocalDate.now(clock),a.getScheduledDate()),a.getStartTime().format(HHMM),a.getEndTime().format(HHMM),
                a.getCapacity(),enrolled(a),a.getStatus(),a.getDescription(),json.readValue(a.getRules(),new TypeReference<List<String>>(){}));
        } catch (JsonProcessingException ex) { throw new IllegalStateException(ex); }
    }
}
