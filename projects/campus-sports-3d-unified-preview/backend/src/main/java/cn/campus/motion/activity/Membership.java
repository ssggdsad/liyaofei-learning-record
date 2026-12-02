// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.activity;
import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
@Data @TableName("activity_membership") public class Membership {
    @TableId(type=IdType.AUTO) private Long id;
    private long userId;
    private String activityId;
    private boolean favorite;
    private boolean joined;
}
