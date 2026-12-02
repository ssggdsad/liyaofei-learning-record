// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.venue;

import static cn.campus.motion.venue.VenueDtos.*;
import cn.campus.motion.booking.BookingMapper;
import cn.campus.motion.booking.BookingOrder;
import cn.campus.motion.web.ApiException;
import cn.campus.motion.web.LiyaofeiPage;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;

@Service
public class VenueService {
    private static final DateTimeFormatter HHMM=DateTimeFormatter.ofPattern("HH:mm");
    private final VenueMapper venues;
    private final VenueSlotMapper slots;
    private final BookingMapper orders;
    private final VenueCache cache;
    private final VenueImages images;
    private final ObjectMapper json;
    private final Clock clock;
    public VenueService(VenueMapper venues,VenueSlotMapper slots,BookingMapper orders,VenueCache cache,VenueImages images,ObjectMapper json,Clock clock) {
        this.venues=venues;this.slots=slots;this.orders=orders;this.cache=cache;this.images=images;this.json=json;this.clock=clock;
    }
    public List<VenueView> list(String keyword,String category,Boolean open) {
        String q=keyword==null?"":keyword.strip();
        var views=cache.get("list|"+q.length()+":"+q+"|"+category+"|"+open,VenueView[].class,()->query(q,category,open).toArray(VenueView[]::new));
        return Arrays.asList(views);
    }
    private List<VenueView> query(String q,String category,Boolean open) {
        return liyaofeiViews(venues.selectList(liyaofeiFilter(q,category,open).orderByAsc(Venue::getId).last("LIMIT 200")));
    }
    public LiyaofeiPage<VenueView> liyaofeiPage(String liyaofeiQ,String liyaofeiCategory,Boolean liyaofeiOpen,int liyaofeiPage,int liyaofeiSize) {
        var liyaofeiLimit=LiyaofeiPage.liyaofeiLimit(liyaofeiPage,liyaofeiSize);
        var liyaofeiWhere=liyaofeiFilter(liyaofeiQ,liyaofeiCategory,liyaofeiOpen);
        long liyaofeiTotal=venues.selectCount(liyaofeiWhere);
        var liyaofeiRows=venues.selectList(liyaofeiWhere.orderByAsc(Venue::getId).last(liyaofeiLimit));
        return new LiyaofeiPage<>(liyaofeiViews(liyaofeiRows),liyaofeiTotal,liyaofeiPage,liyaofeiSize);
    }
    private com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<Venue> liyaofeiFilter(String q,String category,Boolean open) {
        var where=Wrappers.<Venue>lambdaQuery().eq(Venue::isDeleted,false);
        q=q==null?"":q.strip();
        String liyaofeiKeyword=q;
        if (!liyaofeiKeyword.isBlank()) where.and(w->w.like(Venue::getName,liyaofeiKeyword).or().like(Venue::getLocation,liyaofeiKeyword));
        if (category!=null) where.eq(Venue::getCategory,category);
        if (open!=null) where.eq(Venue::isOpen,open);
        return where;
    }
    private List<VenueView> liyaofeiViews(List<Venue> found) {
        if (found.isEmpty()) return List.of();
        var grouped=slots.selectList(Wrappers.<VenueSlot>lambdaQuery().in(VenueSlot::getVenueId,found.stream().map(Venue::getId).toList())
            .orderByAsc(VenueSlot::getStartTime)).stream().collect(Collectors.groupingBy(VenueSlot::getVenueId));
        return found.stream().map(v->view(v,grouped.getOrDefault(v.getId(),List.of()))).toList();
    }
    public VenueView detail(String id) { return cache.get("detail|"+id,VenueView.class,()->current(require(id))); }
    public Venue require(String id) {
        var v=venues.selectById(id);
        if (v==null || v.isDeleted()) throw ApiException.notFound("场馆不存在或已移除");
        return v;
    }
    public Venue lock(String id) {
        if (venues.lockId(id)==null) throw ApiException.notFound("场馆不存在");
        return require(id);
    }
    @Transactional(isolation=Isolation.READ_COMMITTED) public VenueView create(VenueCreateRequest form) {
        if (venues.selectById(form.id())!=null) throw ApiException.conflict("场馆编号已被使用");
        Venue v=new Venue();v.setId(form.id()); apply(v,form.venue()); v.setImagePath(defaultImage(v.getCategory()));
        venues.insert(v);
        insertSlot(v.getId(),"morning","早间",LocalTime.of(8,0),LocalTime.of(9,0),form.capacity());
        insertSlot(v.getId(),"evening","傍晚",LocalTime.of(18,0),LocalTime.of(19,0),form.capacity());
        insertSlot(v.getId(),"late","晚间",LocalTime.of(19,0),LocalTime.of(20,0),form.capacity());
        cache.invalidate(); return current(v);
    }
    @Transactional(isolation=Isolation.READ_COMMITTED) public VenueView edit(String id,VenueFields form) {
        Venue v=lock(id);
        if (v.getImagePath().startsWith("images/") && !v.getCategory().equals(form.category())) v.setImagePath(defaultImage(form.category()));
        apply(v,form); venues.updateById(v);cache.invalidate();return current(v);
    }
    @Transactional(isolation=Isolation.READ_COMMITTED) public void remove(String id) {
        Venue v=lock(id);
        LocalDateTime now=LocalDateTime.now(clock);
        long active=orders.selectCount(Wrappers.<BookingOrder>lambdaQuery().eq(BookingOrder::getVenueId,id)
            .eq(BookingOrder::getStatus,"confirmed").and(w->w.gt(BookingOrder::getBookDate,now.toLocalDate())
                .or(t->t.eq(BookingOrder::getBookDate,now.toLocalDate()).gt(BookingOrder::getEndTime,now.toLocalTime()))));
        if (active>0) throw ApiException.conflict("此场馆还有未结束的预约，请先处理预约");
        if (venues.liyaofeiCountUpcomingActivities(id,now)>0) throw ApiException.conflict("此场馆还有未结束的开放活动或已有报名的活动，请先处理活动");
        v.setDeleted(true);v.setOpen(false);venues.updateById(v);cache.invalidate();
    }
    @Transactional(isolation=Isolation.READ_COMMITTED,rollbackFor=IOException.class) public VenueView upload(String id,MultipartFile file) throws IOException {
        Venue v=lock(id);
        var saved=images.store(file);
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override public void afterCompletion(int result) { if (result!=STATUS_COMMITTED) images.discard(saved); }
        });
        v.setImagePath("/media/venues/"+saved.getFileName()); venues.updateById(v);cache.invalidate();return current(v);
    }
    public VenueSlot slot(String venueId,String code) {
        var found=slots.selectOne(Wrappers.<VenueSlot>lambdaQuery().eq(VenueSlot::getVenueId,venueId).eq(VenueSlot::getCode,code));
        if (found==null) throw ApiException.notFound("预约时段不存在");
        return found;
    }
    void insertSlot(String venueId,String code,String label,LocalTime start,LocalTime end,int capacity) {
        var s=new VenueSlot();s.setVenueId(venueId);s.setCode(code);s.setLabel(label);s.setStartTime(start);s.setEndTime(end);s.setCapacity(capacity);slots.insert(s);
    }
    private void apply(Venue v,VenueFields f) {
        v.setName(f.name().strip());v.setCategory(f.category());v.setLocation(f.location().strip());v.setDescription(f.description().strip());
        v.setOpen(f.open());v.setFacilities(toJson(f.facilities()));v.setRules(toJson(f.rules()));
    }
    private VenueView current(Venue v) {
        var times=slots.selectList(Wrappers.<VenueSlot>lambdaQuery().eq(VenueSlot::getVenueId,v.getId()).orderByAsc(VenueSlot::getStartTime));
        return view(v,times);
    }
    private VenueView view(Venue v,List<VenueSlot> times) {
        return new VenueView(v.getId(),v.getName(),v.getCategory(),v.getImagePath(),v.getLocation(),v.isOpen(),v.getDescription(),
            stringList(v.getFacilities()),stringList(v.getRules()),times.stream().map(s->new SlotView(s.getCode(),s.getLabel(),
                s.getStartTime().format(HHMM),s.getEndTime().format(HHMM),s.getCapacity())).toList());
    }
    private String toJson(List<String> items) {
        try { return json.writeValueAsString(items.stream().map(String::strip).toList()); }
        catch (JsonProcessingException ex) { throw new IllegalStateException(ex); }
    }
    private List<String> stringList(String input) {
        try { return json.readValue(input,new TypeReference<List<String>>(){}); }
        catch (JsonProcessingException ex) { throw new IllegalStateException(ex); }
    }
    private static String defaultImage(String cat) {
        return "images/"+(switch(cat){case "篮球"->"basketball";case "羽毛球"->"badminton";case "健身"->"gym";default->"track";})+".svg";
    }
}
