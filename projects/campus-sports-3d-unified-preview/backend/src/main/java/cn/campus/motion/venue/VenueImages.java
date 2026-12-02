// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.venue;

import cn.campus.motion.web.ApiException;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.nio.file.*;
import java.util.Locale;
import java.util.UUID;
import javax.imageio.ImageIO;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

@Component
public class VenueImages {
    private final Path directory;
    public VenueImages(@Qualifier("venueMedia") Path directory) { this.directory=directory; }
    public Path store(MultipartFile input) throws IOException {
        if (input.isEmpty()) throw ApiException.bad("请选择图片");
        if (input.getSize()>4*1024*1024) throw new ApiException(413,"图片不能超过 4 MB");
        if (!"image/png".equals(input.getContentType()) && !"image/jpeg".equals(input.getContentType()))
            throw new ApiException(415,"只接受 PNG 或 JPEG 图片");
        BufferedImage image;
        String format;
        try (var contents=input.getInputStream(); var stream=ImageIO.createImageInputStream(contents)) {
            if (stream==null) throw ApiException.bad("无法读取图片内容");
            var readers=ImageIO.getImageReaders(stream);
            if (!readers.hasNext()) throw ApiException.bad("图片内容无法识别");
            var reader=readers.next();
            try {
                reader.setInput(stream,true,true);
                format=reader.getFormatName().toLowerCase(Locale.ROOT);
                if (!("png".equals(format) && "image/png".equals(input.getContentType())) &&
                    !("jpeg".equals(format) && "image/jpeg".equals(input.getContentType())))
                    throw new ApiException(415,"图片格式与文件内容不一致");
                int width=reader.getWidth(0),height=reader.getHeight(0);
                if (width<1 || height<1 || width>2000 || height>2000) throw ApiException.bad("图片长宽均须在 2000 像素以内");
                image=reader.read(0);
            } finally { reader.dispose(); }
        } catch (IOException ex) { throw ApiException.bad("图片内容已损坏"); }
        String name=UUID.randomUUID()+ ("jpeg".equals(format)?".jpg":".png");
        Path temp=Files.createTempFile(directory,"venue-",".tmp");
        try {
            if (!ImageIO.write(image,format,temp.toFile())) throw new IOException("image encoder unavailable");
            return Files.move(temp,directory.resolve(name),StandardCopyOption.ATOMIC_MOVE);
        } finally { Files.deleteIfExists(temp); }
    }
    public void discard(Path path) {
        try { Files.deleteIfExists(path); }
        catch (IOException ex) { org.slf4j.LoggerFactory.getLogger(getClass()).warn("Unpublished asset cleanup skipped"); }
    }
}
