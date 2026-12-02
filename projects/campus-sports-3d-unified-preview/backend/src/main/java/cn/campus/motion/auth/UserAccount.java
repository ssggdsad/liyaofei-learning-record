// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.auth;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import java.time.LocalDateTime;
import lombok.Data;

@Data @TableName("campus_user")
public class UserAccount {
    @TableId(type = IdType.AUTO) private Long id;
    private String username;
    private String passwordHash;
    private String displayName;
    private String studentId;
    private String accountRole;
    private boolean enabled;
    private boolean deleted;
    private int authVersion;
    private String sports;
    private boolean notifications;
    private LocalDateTime createdAt;
}
