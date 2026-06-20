using Asp.Versioning;
using FluentValidation;
using FluentValidation.AspNetCore;
using Microsoft.EntityFrameworkCore;
using MyApi.Data;
using MyApi.Services;
using Serilog;

var builder = WebApplication.CreateBuilder(args);

// --- Logging: Serilog ---
builder.Host.UseSerilog((context, config) =>
    config.ReadFrom.Configuration(context.Configuration));

// --- Controllers + FluentValidation ---
builder.Services.AddControllers();
builder.Services.AddValidatorsFromAssemblyContaining<Program>();
builder.Services.AddFluentValidationAutoValidation();

// --- API versioning (Asp.Versioning) ---
builder.Services
    .AddApiVersioning(options =>
    {
        options.DefaultApiVersion = new ApiVersion(1, 0);
        options.AssumeDefaultVersionWhenUnspecified = true;
        options.ReportApiVersions = true;
    })
    .AddApiExplorer(options =>
    {
        options.GroupNameFormat = "'v'VVV";
        options.SubstituteApiVersionInUrl = true;
    });

// --- OpenAPI / Swagger (Swashbuckle is NOT in the .NET 9 default template — add it explicitly) ---
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// --- EF Core ---
// Swap UseInMemoryDatabase for UseNpgsql / UseSqlServer in real usage; the
// integration test overrides this registration with the in-memory provider.
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseInMemoryDatabase("MyApi"));

// --- Application services ---
builder.Services.AddScoped<IWidgetService, WidgetService>();

builder.Services.AddProblemDetails();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseSerilogRequestLogging();
app.UseExceptionHandler();
app.UseHttpsRedirection();
app.MapControllers();

app.Run();

// Exposed so WebApplicationFactory<Program> can boot the app from the test project.
public partial class Program;
