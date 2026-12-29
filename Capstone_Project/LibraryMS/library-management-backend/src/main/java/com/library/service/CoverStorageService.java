package com.library.service;

import com.library.config.LibraryProperties;
import com.library.exception.BusinessException;
import com.library.exception.ResourceNotFoundException;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Arrays;
import java.util.UUID;
import java.util.regex.Pattern;

/** Stores cover images on disk. The type is decided from the file's bytes, never from its name. */
@Service
public class CoverStorageService {
    private static final Pattern SAFE_NAME = Pattern.compile("[0-9a-f-]{36}\\.(jpg|png|webp)");

    private final Path directory;

    public CoverStorageService(LibraryProperties properties) {
        this.directory = Path.of(properties.upload().directory()).toAbsolutePath().normalize();
    }

    public String store(MultipartFile file) {
        try {
            byte[] bytes = file.getBytes();
            String name = UUID.randomUUID() + "." + extensionOf(bytes);
            Files.createDirectories(directory);
            Files.write(directory.resolve(name), bytes);
            return name;
        } catch (IOException e) {
            throw new UncheckedIOException("Could not store the image", e);
        }
    }

    public Resource load(String name) {
        Path path = directory.resolve(name);
        if (!SAFE_NAME.matcher(name).matches() || !Files.isRegularFile(path)) {
            throw new ResourceNotFoundException("Image", name);
        }
        return new FileSystemResource(path);
    }

    public MediaType typeOf(String name) {
        if (name.endsWith(".png")) return MediaType.IMAGE_PNG;
        if (name.endsWith(".webp")) return MediaType.parseMediaType("image/webp");
        return MediaType.IMAGE_JPEG;
    }

    private String extensionOf(byte[] b) {
        if (b.length > 12) {
            if ((b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF) return "jpg";
            if ((b[0] & 0xFF) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G') return "png";
            if ("RIFF".equals(new String(Arrays.copyOfRange(b, 0, 4)))
                    && "WEBP".equals(new String(Arrays.copyOfRange(b, 8, 12)))) return "webp";
        }
        throw new BusinessException("Only JPEG, PNG or WEBP images are allowed");
    }
}
