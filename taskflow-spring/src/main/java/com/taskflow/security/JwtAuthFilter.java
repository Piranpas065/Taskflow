package com.taskflow.security;

import java.io.IOException;

import org.springframework.stereotype.Component;

import com.taskflow.model.AppUser;
import com.taskflow.service.UserService;

import jakarta.servlet.Filter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.FilterConfig;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtAuthFilter implements Filter {
    private final JwtService jwtService;
    private final UserService userService;

    public JwtAuthFilter(JwtService jwtService, UserService userService) {
        this.jwtService = jwtService;
        this.userService = userService;
    }

    @Override
    public void init(FilterConfig filterConfig) {
    }

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain) throws IOException, ServletException {
        HttpServletRequest httpRequest = (HttpServletRequest) request;
        HttpServletResponse httpResponse = (HttpServletResponse) response;
        String path = httpRequest.getRequestURI();

        addCorsHeaders(httpRequest, httpResponse);
        if ("OPTIONS".equalsIgnoreCase(httpRequest.getMethod())) {
            httpResponse.setStatus(HttpServletResponse.SC_OK);
            return;
        }

        if (path.startsWith("/api/auth/") || path.startsWith("/actuator") || path.startsWith("/h2-console") || path.equals("/") || path.equals("/favicon.ico")) {
            chain.doFilter(request, response);
            return;
        }

        String authHeader = httpRequest.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            httpResponse.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            httpResponse.setContentType("application/json");
            httpResponse.getWriter().write("{\"message\":\"Unauthorized\"}");
            return;
        }

        String token = authHeader.substring(7);
        try {
            String email = jwtService.extractUsername(token);
            AppUser user = userService.getByEmail(email);
            if (!jwtService.isTokenValid(token, user.getEmail())) {
                throw new IllegalArgumentException("Invalid token");
            }
            httpRequest.setAttribute("authUser", user);
            httpRequest.setAttribute("authRole", user.getRole().name());
            chain.doFilter(request, response);
        } catch (IllegalArgumentException | IllegalStateException ex) {
            httpResponse.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            httpResponse.setContentType("application/json");
            httpResponse.getWriter().write("{\"message\":\"Invalid or expired token\"}");
        }
    }

    @Override
    public void destroy() {
    }

    private void addCorsHeaders(HttpServletRequest request, HttpServletResponse response) {
        String origin = request.getHeader("Origin");
        response.setHeader("Vary", "Origin");
        response.setHeader("Access-Control-Allow-Origin", origin == null ? "*" : origin);
        response.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
        response.setHeader("Access-Control-Allow-Headers", "Authorization,Content-Type");
    }
}
