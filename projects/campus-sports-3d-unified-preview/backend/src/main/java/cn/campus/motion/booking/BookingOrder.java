// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.booking;

import com.baomidou.mybatisplus.annotation.*;
import java.time.*;
import lombok.Data;

@Data @TableName("booking_order")
public class BookingOrder {
    @TableId(type=IdType.INPUT) private String id;
    private long userId;
    private String venueId;
    private String slotCode;
    private LocalDate bookDate;
    private LocalTime startTime;
    private LocalTime endTime;
    private String venueName;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime cancelledAt;
}
