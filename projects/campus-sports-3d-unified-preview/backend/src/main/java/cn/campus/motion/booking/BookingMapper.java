// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.booking;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import java.time.LocalDate;
import java.util.List;
import org.apache.ibatis.annotations.*;

@Mapper
public interface BookingMapper extends BaseMapper<BookingOrder> {
    @Select("SELECT venue_id AS venueId,slot_code AS slotId,book_date AS date,COUNT(*) AS reserved FROM booking_order " +
            "WHERE status='confirmed' AND book_date BETWEEN #{first} AND #{last} GROUP BY venue_id,slot_code,book_date")
    List<BookingDtos.SlotOccupancy> countBySlot(@Param("first") LocalDate first,@Param("last") LocalDate last);
}
