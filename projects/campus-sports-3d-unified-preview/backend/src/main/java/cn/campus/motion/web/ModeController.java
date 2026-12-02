// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.web;

import java.time.*;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api")
public class ModeController {
    private final Clock clock;
    public ModeController(Clock clock) { this.clock=clock; }
    public record SiteConfig(String mode,LocalDate date,String zone,String scope) { }
    @GetMapping("/config") public ApiResult<SiteConfig> config() {
        return ApiResult.ok(new SiteConfig("server",LocalDate.now(clock),clock.getZone().getId(),"本机课程数据，不是学校服务"));
    }
}
