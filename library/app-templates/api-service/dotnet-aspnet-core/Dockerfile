# syntax=docker/dockerfile:1

# --- Build stage ---
# Pinned to the .NET 8 LTS SDK. Bump the tags to 9.0 together with the
# TargetFramework when you move off LTS.
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Restore first (cached when only source changes).
COPY ["src/MyApi/MyApi.csproj", "src/MyApi/"]
RUN dotnet restore "src/MyApi/MyApi.csproj"

# Build + publish.
COPY . .
WORKDIR /src/src/MyApi
RUN dotnet publish "MyApi.csproj" -c Release -o /app/publish /p:UseAppHost=false

# --- Runtime stage ---
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app

# Run as the non-root user shipped in the base image.
USER $APP_UID

ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080

COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "MyApi.dll"]
