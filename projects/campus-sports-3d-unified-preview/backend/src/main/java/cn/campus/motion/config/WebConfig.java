// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityScheme;
import java.io.IOException;
import java.nio.file.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.web.servlet.config.annotation.*;

@Configuration
public class WebConfig implements WebMvcConfigurer {
    private final Path media;
    public WebConfig(@Value("${motion.media-dir}") String dir) throws IOException {
        media=Path.of(dir).toAbsolutePath().normalize(); Files.createDirectories(media);
    }
    @Bean Path venueMedia() { return media; }
    @Override public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/media/venues/**").addResourceLocations(media.toUri().toString());
    }
    @Bean OpenAPI motionApi() {
        return new OpenAPI().info(new Info().title("跃动校园 API").version("1.0")
            .description("Web 架构技术课程。用户、运动场馆服务、预约订单；数据保存在本机 MySQL，不代表学校实际服务。需要账号的接口使用 Bearer JWT。"))
            .components(new Components().addSecuritySchemes("bearerAuth",new SecurityScheme()
                .type(SecurityScheme.Type.HTTP).scheme("bearer").bearerFormat("JWT")));
    }
}
