// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.venue;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

@Data @TableName("venue")
public class Venue {
    @TableId(type=IdType.INPUT) private String id;
    private String name;
    private String category;
    private String imagePath;
    private String location;
    private String description;
    private String facilities;
    private String rules;
    @TableField("is_open") private boolean open;
    private boolean deleted;
}
