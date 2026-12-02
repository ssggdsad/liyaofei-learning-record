// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.venue;

import static cn.campus.motion.venue.VenueDtos.*;
import cn.campus.motion.web.ApiResult;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.io.IOException;
import java.util.List;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController @RequestMapping("/api/venues") @Tag(name="2. 场馆服务")
public class VenueController {
    private final VenueService service;
    public VenueController(VenueService service) { this.service=service; }
    @GetMapping @Operation(summary="按关键词、运动类别、开放状态查询场馆")
    public ApiResult<List<VenueView>> list(@RequestParam(required=false) @Size(max=64) String q,
        @RequestParam(required=false) @Pattern(regexp=CATEGORY) String category,@RequestParam(required=false) Boolean open) {
        return ApiResult.ok(service.list(q,category,open));
    }
    @GetMapping("/{id}") @Operation(summary="场馆详情与固定时段")
    public ApiResult<VenueView> detail(@PathVariable @Pattern(regexp=SLUG) String id) { return ApiResult.ok(service.detail(id)); }
    @PostMapping @ResponseStatus(HttpStatus.CREATED) @Operation(summary="新建场馆及默认时段（管理员）", security=@SecurityRequirement(name="bearerAuth"))
    public ApiResult<VenueView> create(@Valid @RequestBody VenueCreateRequest form) { return ApiResult.created(service.create(form)); }
    @PutMapping("/{id}") @Operation(summary="编辑场馆资料和开放状态（管理员）", security=@SecurityRequirement(name="bearerAuth"))
    public ApiResult<VenueView> edit(@PathVariable @Pattern(regexp=SLUG) String id,@Valid @RequestBody VenueFields form) { return ApiResult.ok(service.edit(id,form)); }
    @DeleteMapping("/{id}") @Operation(summary="移除场馆、保留历史单据（管理员）", security=@SecurityRequirement(name="bearerAuth"))
    public ApiResult<Void> remove(@PathVariable @Pattern(regexp=SLUG) String id) { service.remove(id); return ApiResult.ok(null); }
    @PostMapping(value="/{id}/image",consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary="上传 PNG/JPEG 场馆图，最大 4 MB（管理员）", security=@SecurityRequirement(name="bearerAuth"))
    public ApiResult<VenueView> upload(@PathVariable @Pattern(regexp=SLUG) String id,@RequestPart("file") MultipartFile file) throws IOException {
        return ApiResult.ok(service.upload(id,file));
    }
}
