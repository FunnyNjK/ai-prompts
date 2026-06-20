# syntax=docker/dockerfile:1
# Multi-stage build for an ASP.NET Core MVC app. Pinned to .NET 8 LTS.
# Replace MyApp / MyApp.csproj below with your project name.

# --- Build stage ---
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Restore first (better layer caching): copy only project files.
COPY ["example/MyApp/MyApp.csproj", "example/MyApp/"]
RUN dotnet restore "example/MyApp/MyApp.csproj"

# Copy the rest and publish.
COPY . .
WORKDIR /src/example/MyApp
RUN dotnet publish "MyApp.csproj" -c Release -o /app/publish /p:UseAppHost=false

# --- Runtime stage ---
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app

# Run as the built-in non-root user provided by the aspnet image.
USER $APP_UID

ENV ASPNETCORE_HTTP_PORTS=8080
EXPOSE 8080

COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "MyApp.dll"]
