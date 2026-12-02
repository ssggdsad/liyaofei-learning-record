// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.booking;

import static cn.campus.motion.auth.UserController.id;
import static cn.campus.motion.booking.BookingDtos.*;
import cn.campus.motion.venue.VenueDtos;
import cn.campus.motion.web.ApiResult;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Pattern;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api") @Tag(name="3. 场馆预约订单")
public class BookingController {
    private static final String STATUS="confirmed|cancelled";
    private static final String UUID="[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}";
    private final BookingService service;
    public BookingController(BookingService service) { this.service=service; }
    @GetMapping("/availability") @Operation(summary="查看未来 7 天数据库内的预约占用")
    public ApiResult<List<SlotOccupancy>> availability() { return ApiResult.ok(service.availability()); }
    @PostMapping("/bookings") @ResponseStatus(HttpStatus.CREATED) @Operation(summary="创建预约，服务端检查名额与时间冲突", security=@SecurityRequirement(name="bearerAuth"))
    public ApiResult<BookingView> create(@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody BookingCreateRequest form) { return ApiResult.created(service.create(id(jwt),form)); }
    @GetMapping("/bookings") @Operation(summary="查询当前账号的预约", security=@SecurityRequirement(name="bearerAuth"))
    public ApiResult<List<BookingView>> mine(@AuthenticationPrincipal Jwt jwt,@RequestParam(required=false) @Pattern(regexp=STATUS) String status) {
        return ApiResult.ok(service.list(id(jwt),null,null,status));
    }
    @GetMapping("/bookings/{orderId}") @Operation(summary="约单详情，仅本人或管理员可见", security=@SecurityRequirement(name="bearerAuth"))
    public ApiResult<BookingView> detail(@PathVariable @Pattern(regexp=UUID) String orderId,@AuthenticationPrincipal Jwt jwt,Authentication auth) {
        return ApiResult.ok(service.detail(orderId,id(jwt),admin(auth)));
    }
    @PatchMapping("/bookings/{orderId}/cancel") @Operation(summary="取消未开始的预约并释放名额", security=@SecurityRequirement(name="bearerAuth"))
    public ApiResult<BookingView> cancel(@PathVariable @Pattern(regexp=UUID) String orderId,@AuthenticationPrincipal Jwt jwt,Authentication auth) {
        return ApiResult.ok(service.cancel(orderId,id(jwt),admin(auth)));
    }
    @GetMapping("/admin/bookings") @Operation(summary="按用户、场馆、日期和状态查预约（管理员）", security=@SecurityRequirement(name="bearerAuth"))
    public ApiResult<List<BookingView>> all(@RequestParam(required=false) Long userId,
        @RequestParam(required=false) @Pattern(regexp=VenueDtos.SLUG) String venueId,
        @RequestParam(required=false) @DateTimeFormat(iso=DateTimeFormat.ISO.DATE) LocalDate date,
        @RequestParam(required=false) @Pattern(regexp=STATUS) String status) {
        return ApiResult.ok(service.list(userId,venueId,date,status));
    }
    private static boolean admin(Authentication auth) { return auth.getAuthorities().stream().anyMatch(x->x.getAuthority().equals("ROLE_ADMIN")); }
}
