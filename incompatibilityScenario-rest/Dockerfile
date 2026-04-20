# -------- STAGE 1: BUILD --------
# Use Maven + OpenJDK 17 image to compile the application
FROM maven:3.8.5-openjdk-17-slim AS build

# Set working directory inside the container
WORKDIR /home/app

# Copy Maven configuration file
COPY pom.xml .

# Copy source code
COPY src ./src

# Build the Spring Boot JAR (skip tests to speed up build)
RUN mvn clean package -DskipTests


# -------- STAGE 2: RUNTIME --------
# Lightweight JRE image to run the app (smaller than full JDK)
FROM eclipse-temurin:17-jre-alpine

# Create non-root group and user for security best practices
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Set working directory
WORKDIR /home/app

# Copy the generated JAR from the build stage
COPY --from=build /home/app/target/incompatibilityScenario-rest-0.0.1-SNAPSHOT.jar app.jar

# Switch to non-root user
USER appuser

# Expose application port (Spring Boot default)
EXPOSE 8080

# Command to run the application
ENTRYPOINT ["java", "-jar", "app.jar"]
