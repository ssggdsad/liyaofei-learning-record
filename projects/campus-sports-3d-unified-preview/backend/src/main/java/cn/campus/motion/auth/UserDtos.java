// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.auth;

import jakarta.validation.constraints.*;
import com.fasterxml.jackson.annotation.JsonInclude;
import java.time.LocalDateTime;
import java.util.List;

public final class UserDtos {
    private UserDtos() { }
    public static final String USERNAME = "[A-Za-z0-9_]{3,24}";
    public static final String STUDENT_ID = "(?:[0-9]{6,24})?";
    public static final String LIYAOFEI_EMAIL = "(?:[^\\s@]+@[^\\s@]+\\.[^\\s@]+)?";
    public static final String SPORTS = "跑步|篮球|羽毛球|健身";
    public record UserRegistration(@NotBlank @Pattern(regexp=USERNAME) String username,
                               @NotBlank @Size(min=10,max=48) String password,
                               @NotBlank @Size(max=16) String displayName,
                               @Pattern(regexp=STUDENT_ID) String studentId,
                               @Email @Size(max=120) @Pattern(regexp=LIYAOFEI_EMAIL) String email) { }
    public record LoginRequest(@NotBlank @Pattern(regexp=USERNAME) String username,
                        @NotBlank @Size(min=10,max=48) String password) { }
    public record ProfileUpdate(@NotBlank @Size(max=16) String displayName,
                              @Pattern(regexp=STUDENT_ID) String studentId,
                              @NotNull @Size(max=4) List<@NotNull @Pattern(regexp=SPORTS) String> preferredSports,
                              @NotNull Boolean notifications,
                              @Email @Size(max=120) @Pattern(regexp=LIYAOFEI_EMAIL) String email) { }
    public record PasswordChange(@NotBlank @Size(min=10,max=48) String currentPassword,
                               @NotBlank @Size(min=10,max=48) String newPassword) { }
    public record ManagedUserUpdate(@NotBlank @Size(max=16) String displayName,
                              @Pattern(regexp=STUDENT_ID) String studentId,
                              @NotNull Boolean enabled) { }
    public record UserView(long id, String username, String displayName, String studentId,
                       String role, boolean enabled, List<String> preferredSports,
                       boolean notifications, LocalDateTime createdAt,
                       @JsonInclude(JsonInclude.Include.NON_NULL) String email) { }
    public record LoginSession(String accessToken, String tokenType, long expiresIn, UserView user) { }
}
