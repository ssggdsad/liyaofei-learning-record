// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.booking;

import cn.campus.motion.web.ApiException;
import java.time.*;

public final class BookingPolicy {
    private BookingPolicy() { }
    public static void validateTime(LocalDate date,LocalTime start,LocalDateTime now) {
        if (date.isBefore(now.toLocalDate()) || date.isAfter(now.toLocalDate().plusDays(6)))
            throw ApiException.bad("请选择未来 7 天内的日期");
        if (!date.atTime(start).isAfter(now)) throw ApiException.conflict("时段已经开始或过期");
    }
    public static void validateStock(long reserved,int limit,long overlaps) {
        if (overlaps>0) throw ApiException.conflict("你在此时段已预约其他场馆");
        if (reserved>=limit) throw ApiException.conflict("这个时段已经约满");
    }
    public static void validateCancel(BookingOrder order,LocalDateTime now) {
        if (!"confirmed".equals(order.getStatus())) throw ApiException.conflict("该预约已取消");
        if (!order.getBookDate().atTime(order.getStartTime()).isAfter(now))
            throw ApiException.conflict("已经开始或结束的预约不能取消");
    }
}
