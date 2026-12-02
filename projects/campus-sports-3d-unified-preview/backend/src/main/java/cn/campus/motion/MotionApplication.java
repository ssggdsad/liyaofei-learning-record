// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import java.time.Clock;
import java.time.ZoneId;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class MotionApplication {
    public static void main(String[] args) { SpringApplication.run(MotionApplication.class, args); }
    @Bean Clock campusClock() { return Clock.system(ZoneId.of("Asia/Shanghai")); }
}
