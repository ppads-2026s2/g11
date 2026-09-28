# ---------- Build ----------
FROM maven:3.9-eclipse-temurin-25 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn -B -q clean package -DskipTests

# ---------- Runtime ----------
FROM eclipse-temurin:25-jre
WORKDIR /app

RUN groupadd --system app && useradd --system --gid app --no-create-home app
COPY --from=build /app/target/*.jar app.jar
USER app

# Ajustes de memória para o plano gratuito (512 MB). Não contém segredos.
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=65 -XX:+UseSerialGC"

# Nenhuma credencial é definida aqui: tudo vem de variáveis de ambiente em tempo de execução.
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
