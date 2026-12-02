// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.booking;

import cn.campus.motion.web.ApiException;
import java.time.*;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class BookingPolicyTest {
    static final LocalDateTime NOW=LocalDateTime.of(2026,11,25,10,0);
    @Test void acceptsLastDayOfWindow() {
        assertDoesNotThrow(()->BookingPolicy.validateTime(NOW.toLocalDate().plusDays(6),LocalTime.of(8,0),NOW));
    }
    @Test void rejectsOutsideWindow() {
        assertEquals(400,assertThrows(ApiException.class,()->BookingPolicy.validateTime(NOW.toLocalDate().plusDays(7),LocalTime.NOON,NOW)).status());
    }
    @Test void rejectsStartedSlot() {
        assertEquals(409,assertThrows(ApiException.class,()->BookingPolicy.validateTime(NOW.toLocalDate(),NOW.toLocalTime(),NOW)).status());
    }
    @Test void checksCapacity() {
        assertDoesNotThrow(()->BookingPolicy.validateStock(2,3,0));
        assertEquals(409,assertThrows(ApiException.class,()->BookingPolicy.validateStock(3,3,0)).status());
    }
    @Test void rejectsOverlappingUserBooking() {
        assertEquals(409,assertThrows(ApiException.class,()->BookingPolicy.validateStock(0,3,1)).status());
    }
    @Test void checksCancellableOrder() {
        var order=new BookingOrder();order.setBookDate(NOW.toLocalDate());order.setStartTime(LocalTime.NOON);order.setStatus("confirmed");
        assertDoesNotThrow(()->BookingPolicy.validateCancel(order,NOW));
        assertThrows(ApiException.class,()->BookingPolicy.validateCancel(order,NOW.plusHours(2)));
        order.setStatus("cancelled");assertThrows(ApiException.class,()->BookingPolicy.validateCancel(order,NOW));
    }
}
