using Microsoft.EntityFrameworkCore;
using MyApp.Data;
using MyApp.Services;

var builder = WebApplication.CreateBuilder(args);

// MVC + Razor views.
builder.Services.AddControllersWithViews();

// EF Core (SQLite). Connection string comes from config; falls back to a local file.
var connectionString = builder.Configuration.GetConnectionString("Default")
    ?? "Data Source=myapp.db";
builder.Services.AddDbContext<AppDbContext>(options => options.UseSqlite(connectionString));

// Business logic behind an interface, injected via DI.
builder.Services.AddScoped<IWidgetService, WidgetService>();

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseStaticFiles();
app.UseRouting();
app.UseAuthorization();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Widgets}/{action=Index}/{id?}");

app.Run();

// Exposed so the integration test's WebApplicationFactory<Program> can reference the entry point.
public partial class Program;
