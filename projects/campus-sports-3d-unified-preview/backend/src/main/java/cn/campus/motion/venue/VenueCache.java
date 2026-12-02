// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.venue;

import cn.campus.motion.web.MetaMapper;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.HexFormat;
import java.util.function.Supplier;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

@Component
public class VenueCache {
    private final StringRedisTemplate redis;
    private final MetaMapper meta;
    private final ObjectMapper json;
    private static final Logger LOG=LoggerFactory.getLogger(VenueCache.class);
    public VenueCache(StringRedisTemplate redis,MetaMapper meta,ObjectMapper json) { this.redis=redis; this.meta=meta; this.json=json; }
    public <T> T get(String discriminator,Class<T> type,Supplier<T> loader) {
        // Stamp is updated in the same SQL transaction as the venue. Old keys cannot be read after commit.
        String key="motion:venues:v"+meta.venueRevision()+":"+hash(discriminator);
        try {
            String previous=redis.opsForValue().get(key);
            if (previous!=null) {
                T hit=json.readValue(previous,type);
                LOG.info("venue-cache HIT {}",key);
                return hit;
            }
        } catch (DataAccessException|JsonProcessingException ex) {
            LOG.warn("venue-cache unavailable ({}); using database",ex.getClass().getSimpleName());
            return loader.get();
        }
        T fresh=loader.get();
        try {
            redis.opsForValue().set(key,json.writeValueAsString(fresh),Duration.ofMinutes(4));
            LOG.info("venue-cache MISS stored {}",key);
        } catch (DataAccessException|JsonProcessingException ex) { LOG.warn("venue-cache write skipped: {}",ex.getClass().getSimpleName()); }
        return fresh;
    }
    public void invalidate() { meta.advanceVenues(); }
    private static String hash(String value) {
        try { return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8))); }
        catch (java.security.NoSuchAlgorithmException ex) { throw new IllegalStateException(ex); }
    }
}
