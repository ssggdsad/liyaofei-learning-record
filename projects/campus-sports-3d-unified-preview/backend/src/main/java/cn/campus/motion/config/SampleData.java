// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.config;

import cn.campus.motion.activity.*;
import cn.campus.motion.auth.UserService;
import cn.campus.motion.venue.*;
import cn.campus.motion.web.MetaMapper;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.time.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.*;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class SampleData {
    private final MetaMapper meta;
    private final VenueMapper venues;
    private final VenueSlotMapper slots;
    private final ActivityMapper activities;
    private final ObjectMapper json;
    private final Clock clock;
    public SampleData(MetaMapper meta,VenueMapper venues,VenueSlotMapper slots,ActivityMapper activities,ObjectMapper json,Clock clock) {
        this.meta=meta;this.venues=venues;this.slots=slots;this.activities=activities;this.json=json;this.clock=clock;
    }
    @Transactional(rollbackFor=IOException.class) public void insertOnce() throws IOException {
        if (meta.sampleVersionForUpdate()>0) return;
        for (JsonNode source:files("venues.json")) {
            var v=new Venue();v.setId(text(source,"id"));v.setName(text(source,"name"));v.setCategory(text(source,"category"));
            v.setImagePath(text(source,"image"));v.setLocation(text(source,"location"));v.setDescription(text(source,"description"));
            v.setOpen(source.get("open").asBoolean());v.setFacilities(source.get("facilities").toString());v.setRules(source.get("rules").toString());
            venues.insert(v);
            for (JsonNode data:source.get("slots")) {
                var s=new VenueSlot();s.setVenueId(v.getId());s.setCode(text(data,"id"));s.setLabel(text(data,"label"));
                s.setStartTime(LocalTime.parse(text(data,"start")));s.setEndTime(LocalTime.parse(text(data,"end")));s.setCapacity(data.get("capacity").asInt());slots.insert(s);
            }
        }
        LocalDate date=LocalDate.now(clock);
        for (JsonNode source:files("activities.json")) {
            var a=new Activity(); a.setId(text(source,"id"));a.setTitle(text(source,"title"));a.setCategory(text(source,"category"));
            a.setVenueId(text(source,"venueId"));a.setImagePath(text(source,"image"));a.setLocation(text(source,"location"));
            a.setScheduledDate(date.plusDays(source.get("dayOffset").asInt()));a.setStartTime(LocalTime.parse(text(source,"startTime")));
            a.setEndTime(LocalTime.parse(text(source,"endTime")));a.setCapacity(source.get("capacity").asInt());
            a.setSampleEnrolled(source.get("enrolled").asInt());a.setStatus(text(source,"status"));a.setDescription(text(source,"description"));
            a.setRules(source.get("rules").toString());activities.insert(a);
        }
        meta.markSeeded();
    }
    private Iterable<JsonNode> files(String file) throws IOException {
        try (var stream=new ClassPathResource("seed/"+file).getInputStream()) { return json.readTree(stream).get("items"); }
    }
    private static String text(JsonNode n,String key) { return n.get(key).asText(); }
    @Configuration static class Runner {
        @Bean ApplicationRunner seed(SampleData samples,UserService users,@Value("${motion.admin-password}") String password) {
            return args -> { users.ensureAdministrator(password); samples.insertOnce(); };
        }
    }
}
