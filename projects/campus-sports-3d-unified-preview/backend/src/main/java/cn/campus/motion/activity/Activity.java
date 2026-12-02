// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.activity;
import com.baomidou.mybatisplus.annotation.*;
import java.time.*;
import lombok.Data;
@Data @TableName("activity") public class Activity {
    @TableId(type=IdType.INPUT) private String id;
    private String venueId;
    private String title;
    private String category;
    private String imagePath;
    private String location;
    private LocalDate scheduledDate;
    private LocalTime startTime;
    private LocalTime endTime;
    private int capacity;
    private int sampleEnrolled;
    private String status;
    private String description;
    private String rules;
}
