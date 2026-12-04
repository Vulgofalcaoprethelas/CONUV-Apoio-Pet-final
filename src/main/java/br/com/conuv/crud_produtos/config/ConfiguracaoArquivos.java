
package br.com.conuv.crud_produtos.config;

import java.nio.file.Path;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class ConfiguracaoArquivos implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {

        Path diretorio = Path.of("uploads", "animais")
                .toAbsolutePath()
                .normalize();

        registry.addResourceHandler("/uploads/animais/**")
                .addResourceLocations(diretorio.toUri().toString());
    }
}
