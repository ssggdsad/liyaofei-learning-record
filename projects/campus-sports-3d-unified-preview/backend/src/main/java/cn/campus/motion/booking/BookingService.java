// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.booking;

import static cn.campus.motion.booking.BookingDtos.*;
import cn.campus.motion.auth.UserMapper;
import cn.campus.motion.auth.UserService;
import cn.campus.motion.venue.VenueMapper;
import cn.campus.motion.venue.VenueService;
import cn.campus.motion.web.ApiException;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BookingService {
    private static final DateTimeFormatter HHMM=DateTimeFormatter.ofPattern("HH:mm");
    private final BookingMapper orders;
    private final UserService users;
    private final UserMapper userRows;
    private final VenueService venues;
    private final VenueMapper venueRows;
    private final Clock clock;
    public BookingService(BookingMapper orders,UserService users,UserMapper userRows,VenueService venues,VenueMapper venueRows,Clock clock) {
        this.orders=orders;this.users=users;this.userRows=userRows;this.venues=venues;this.venueRows=venueRows;this.clock=clock;
    }
    public List<SlotOccupancy> availability() {
        LocalDate today=LocalDate.now(clock);
        return orders.countBySlot(today,today.plusDays(6));
    }
    @Transactional(isolation=Isolation.READ_COMMITTED) public BookingView create(long owner,BookingCreateRequest form) {
        // Fixed lock order: user first, venue second. Counts are always read from current SQL state, never Redis.
        users.lock(owner);
        var venue=venues.lock(form.venueId());
        if (!venue.isOpen()) throw ApiException.conflict("场馆暂停预约");
        var slot=venues.slot(form.venueId(),form.slotId());
        var now=LocalDateTime.now(clock);
        BookingPolicy.validateTime(form.date(),slot.getStartTime(),now);
        long overlaps=orders.selectCount(Wrappers.<BookingOrder>lambdaQuery().eq(BookingOrder::getUserId,owner)
            .eq(BookingOrder::getBookDate,form.date()).eq(BookingOrder::getStatus,"confirmed")
            .lt(BookingOrder::getStartTime,slot.getEndTime()).gt(BookingOrder::getEndTime,slot.getStartTime()));
        long used=orders.selectCount(Wrappers.<BookingOrder>lambdaQuery().eq(BookingOrder::getVenueId,form.venueId())
            .eq(BookingOrder::getSlotCode,form.slotId()).eq(BookingOrder::getBookDate,form.date()).eq(BookingOrder::getStatus,"confirmed"));
        BookingPolicy.validateStock(used,slot.getCapacity(),overlaps);
        var order=new BookingOrder();order.setId(UUID.randomUUID().toString());order.setUserId(owner);order.setVenueId(venue.getId());
        order.setVenueName(venue.getName());order.setSlotCode(slot.getCode());order.setBookDate(form.date());
        order.setStartTime(slot.getStartTime());order.setEndTime(slot.getEndTime());order.setStatus("confirmed");order.setCreatedAt(now);
        orders.insert(order);
        return view(order);
    }
    public List<BookingView> list(Long owner, String venueId, LocalDate date, String status) {
        var w=Wrappers.<BookingOrder>lambdaQuery();
        if (owner!=null) w.eq(BookingOrder::getUserId,owner);
        if (venueId!=null) w.eq(BookingOrder::getVenueId,venueId);
        if (date!=null) w.eq(BookingOrder::getBookDate,date);
        if (status!=null) w.eq(BookingOrder::getStatus,status);
        return orders.selectList(w.orderByDesc(BookingOrder::getBookDate,BookingOrder::getStartTime,BookingOrder::getCreatedAt)
            .last("LIMIT 200")).stream().map(this::view).toList();
    }
    private BookingOrder owned(String id,long requester,boolean admin) {
        var order=orders.selectById(id);
        if (order==null || (!admin && order.getUserId()!=requester)) throw ApiException.notFound("没有这笔预约");
        return order;
    }
    public BookingView detail(String id,long requester,boolean admin) { return view(owned(id,requester,admin)); }
    @Transactional(isolation=Isolation.READ_COMMITTED) public BookingView cancel(String id,long requester,boolean admin) {
        var original=owned(id,requester,admin);
        userRows.lockById(original.getUserId());
        venueRows.lockId(original.getVenueId());
        var order=owned(id,requester,admin);
        var now=LocalDateTime.now(clock);
        BookingPolicy.validateCancel(order,now);
        order.setStatus("cancelled");order.setCancelledAt(now);orders.updateById(order);
        return view(order);
    }
    private BookingView view(BookingOrder b) {
        return new BookingView(b.getId(),b.getUserId(),b.getVenueId(),b.getVenueName(),b.getBookDate(),b.getSlotCode(),
            b.getStartTime().format(HHMM),b.getEndTime().format(HHMM),b.getStatus(),
            b.getCreatedAt().atZone(clock.getZone()).toInstant(),b.getCancelledAt()==null?null:b.getCancelledAt().atZone(clock.getZone()).toInstant());
    }
}
