// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.venue;

import cn.campus.motion.web.ApiException;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.nio.file.*;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;
import static org.junit.jupiter.api.Assertions.*;

class VenueImagesTest {
    @TempDir Path directory;
    @Test void rejectsUnsupportedMime() {
        var part=new MockMultipartFile("file","guide.svg","image/svg+xml",new byte[]{1});
        assertEquals(415,assertThrows(ApiException.class,()->new VenueImages(directory).store(part)).status());
    }
    @Test void rejectsOversizedAndUnrecognizable() {
        var service=new VenueImages(directory);
        assertEquals(413,assertThrows(ApiException.class,()->service.store(new MockMultipartFile("file","a.png","image/png",new byte[4*1024*1024+1]))).status());
        assertEquals(400,assertThrows(ApiException.class,()->service.store(new MockMultipartFile("file","a.png","image/png",new byte[]{1,2,3}))).status());
    }
    @Test void reencodesImageUnderGeneratedName() throws Exception {
        var bytes=new ByteArrayOutputStream();
        ImageIO.write(new BufferedImage(48,32,BufferedImage.TYPE_INT_RGB),"png",bytes);
        var part=new MockMultipartFile("file","client.png","image/png",bytes.toByteArray());
        Path file=new VenueImages(directory).store(part);
        assertEquals(directory,file.getParent()); assertNotEquals("client.png",file.getFileName().toString());
        assertEquals(48,ImageIO.read(file.toFile()).getWidth());
    }
}
