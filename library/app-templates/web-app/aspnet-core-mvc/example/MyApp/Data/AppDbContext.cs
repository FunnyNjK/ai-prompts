using Microsoft.EntityFrameworkCore;
using MyApp.Models;

namespace MyApp.Data;

/// <summary>
/// EF Core DbContext. Create migrations with:
///   dotnet ef migrations add InitialCreate
///   dotnet ef database update
/// </summary>
public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    public DbSet<Widget> Widgets => Set<Widget>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Widget>(entity =>
        {
            entity.HasKey(w => w.Id);
            entity.Property(w => w.Name).IsRequired().HasMaxLength(100);
            entity.Property(w => w.Quantity);
        });
    }
}
