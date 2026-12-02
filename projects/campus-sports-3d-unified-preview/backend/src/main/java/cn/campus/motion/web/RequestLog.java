// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.web;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.servlet.HandlerMapping;

@Component @Order(Ordered.HIGHEST_PRECEDENCE + 10)
public class RequestLog extends OncePerRequestFilter {
    private static final Logger LOG = LoggerFactory.getLogger(RequestLog.class);
    @Override protected boolean shouldNotFilter(HttpServletRequest request) {
        return !request.getRequestURI().startsWith("/api/");
    }
    @Override protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain next)
            throws ServletException, IOException {
        String id = UUID.randomUUID().toString();
        req.setAttribute("motion.req", id);
        res.setHeader("X-Request-Id", id);
        long start = System.nanoTime();
        try { next.doFilter(req, res); }
        finally { LOG.info("request={} {} {} status={} durationMs={}", id, req.getMethod(),
                req.getAttribute(HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE), res.getStatus(),
                (System.nanoTime() - start) / 1_000_000); }
    }
}
