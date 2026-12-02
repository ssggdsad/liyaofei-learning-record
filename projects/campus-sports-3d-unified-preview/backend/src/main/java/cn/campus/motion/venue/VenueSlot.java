// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.venue;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalTime;

@Data @TableName("venue_slot")
public class VenueSlot {
    @TableId(type=IdType.AUTO) private Long id;
    private String venueId;
    private String code;
    private String label;
    private LocalTime startTime;
    private LocalTime endTime;
    private int capacity;
}
