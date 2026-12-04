using Microsoft.EntityFrameworkCore;
using Portfolio.Api.Data;
using Portfolio.Api.DTOs;
using Portfolio.Api.Models;
using Portfolio.Api.Services;

namespace Portfolio.Api.Tests.Services;

public class BlogpostServiceTests
{
    private readonly string _databaseName = Guid.NewGuid().ToString();

    private PortfolioDbContext CreateDbContext()
    {
        var options = new DbContextOptionsBuilder<PortfolioDbContext>()
            .UseInMemoryDatabase(_databaseName)
            .Options;

        return new PortfolioDbContext(options);
    }

    private static Blogpost NewBlogpost(string title) => new()
    {
        Title = title,
        Category = "Leren",
        Summary = $"Samenvatting van {title}",
        Content = $"Inhoud van {title}",
        PublicationDate = new DateTime(2026, 11, 1)
    };

    private async Task<List<Blogpost>> SeedAsync(params Blogpost[] blogposts)
    {
        await using var dbContext = CreateDbContext();
        dbContext.Blogposts.AddRange(blogposts);
        await dbContext.SaveChangesAsync();
        return blogposts.ToList();
    }

    [Fact]
    public async Task GetAllAsync_ReturnsAllBlogpostsOrderedById_WhenBlogpostsExist()
    {
        var seeded = await SeedAsync(NewBlogpost("Eerste"), NewBlogpost("Tweede"));
        await using var dbContext = CreateDbContext();
        var service = new BlogpostService(dbContext);

        var result = await service.GetAllAsync();

        Assert.Equal(2, result.Count);
        Assert.Equal(seeded.Select(blogpost => blogpost.Id).Order(), result.Select(blogpost => blogpost.Id));
        Assert.Equal(["Eerste", "Tweede"], result.Select(blogpost => blogpost.Title));
    }

    [Fact]
    public async Task GetAllAsync_ReturnsEmptyList_WhenNoBlogpostsExist()
    {
        await using var dbContext = CreateDbContext();
        var service = new BlogpostService(dbContext);

        var result = await service.GetAllAsync();

        Assert.NotNull(result);
        Assert.Empty(result);
    }

    [Fact]
    public async Task GetByIdAsync_ReturnsMappedBlogpost_WhenBlogpostExists()
    {
        var blogpost = (await SeedAsync(NewBlogpost("Responsive design"))).Single();
        await using var dbContext = CreateDbContext();
        var service = new BlogpostService(dbContext);

        var result = await service.GetByIdAsync(blogpost.Id);

        Assert.NotNull(result);
        Assert.Equal(blogpost.Id, result.Id);
        Assert.Equal(blogpost.Title, result.Title);
        Assert.Equal(blogpost.Category, result.Category);
        Assert.Equal(blogpost.Summary, result.Summary);
        Assert.Equal(blogpost.Content, result.Content);
        Assert.Equal(blogpost.PublicationDate, result.PublicationDate);
    }

    [Fact]
    public async Task GetByIdAsync_ReturnsNull_WhenBlogpostDoesNotExist()
    {
        await SeedAsync(NewBlogpost("Bestaand"));
        await using var dbContext = CreateDbContext();
        var service = new BlogpostService(dbContext);

        var result = await service.GetByIdAsync(999);

        Assert.Null(result);
    }

    [Fact]
    public async Task CreateAsync_SavesBlogpostAndReturnsDto_WhenDtoIsValid()
    {
        var dto = new CreateBlogpostDto
        {
            Title = "Nieuwe blogpost",
            Category = "Design",
            Summary = "Korte samenvatting",
            Content = "De volledige inhoud",
            PublicationDate = new DateTime(2026, 12, 1)
        };
        await using var dbContext = CreateDbContext();
        var service = new BlogpostService(dbContext);

        var result = await service.CreateAsync(dto);

        Assert.True(result.Id > 0);
        Assert.Equal(dto.Title, result.Title);
        Assert.Equal(dto.Summary, result.Summary);
        await using var verifyContext = CreateDbContext();
        var saved = await verifyContext.Blogposts.SingleAsync();
        Assert.Equal(result.Id, saved.Id);
        Assert.Equal(dto.Title, saved.Title);
        Assert.Equal(dto.Category, saved.Category);
        Assert.Equal(dto.Summary, saved.Summary);
        Assert.Equal(dto.Content, saved.Content);
        Assert.Equal(dto.PublicationDate, saved.PublicationDate);
    }

    [Fact]
    public async Task UpdateAsync_ReturnsTrueAndSavesChanges_WhenBlogpostExists()
    {
        var blogpost = (await SeedAsync(NewBlogpost("Oud"))).Single();
        var dto = new UpdateBlogpostDto
        {
            Title = "Bijgewerkt",
            Category = "Techniek",
            Summary = "Nieuwe samenvatting",
            Content = "Nieuwe inhoud",
            PublicationDate = new DateTime(2026, 12, 2)
        };
        await using var dbContext = CreateDbContext();
        var service = new BlogpostService(dbContext);

        var result = await service.UpdateAsync(blogpost.Id, dto);

        Assert.True(result);
        await using var verifyContext = CreateDbContext();
        var saved = await verifyContext.Blogposts.SingleAsync();
        Assert.Equal(blogpost.Id, saved.Id);
        Assert.Equal(dto.Title, saved.Title);
        Assert.Equal(dto.Category, saved.Category);
        Assert.Equal(dto.Summary, saved.Summary);
        Assert.Equal(dto.Content, saved.Content);
        Assert.Equal(dto.PublicationDate, saved.PublicationDate);
    }

    [Fact]
    public async Task UpdateAsync_ReturnsFalseAndChangesNothing_WhenBlogpostDoesNotExist()
    {
        var blogpost = (await SeedAsync(NewBlogpost("Bestaand"))).Single();
        var dto = new UpdateBlogpostDto { Title = "Bijgewerkt", Category = "Leren", Summary = "Samenvatting", Content = "Inhoud" };
        await using var dbContext = CreateDbContext();
        var service = new BlogpostService(dbContext);

        var result = await service.UpdateAsync(999, dto);

        Assert.False(result);
        await using var verifyContext = CreateDbContext();
        var saved = await verifyContext.Blogposts.SingleAsync();
        Assert.Equal(blogpost.Id, saved.Id);
        Assert.Equal("Bestaand", saved.Title);
    }

    [Fact]
    public async Task DeleteAsync_ReturnsTrueAndRemovesBlogpost_WhenBlogpostExists()
    {
        var blogposts = await SeedAsync(NewBlogpost("Verwijderen"), NewBlogpost("Behouden"));
        await using var dbContext = CreateDbContext();
        var service = new BlogpostService(dbContext);

        var result = await service.DeleteAsync(blogposts[0].Id);

        Assert.True(result);
        await using var verifyContext = CreateDbContext();
        var remaining = await verifyContext.Blogposts.SingleAsync();
        Assert.Equal(blogposts[1].Id, remaining.Id);
        Assert.Equal("Behouden", remaining.Title);
    }

    [Fact]
    public async Task DeleteAsync_ReturnsFalseAndKeepsBlogposts_WhenBlogpostDoesNotExist()
    {
        await SeedAsync(NewBlogpost("Bestaand"));
        await using var dbContext = CreateDbContext();
        var service = new BlogpostService(dbContext);

        var result = await service.DeleteAsync(999);

        Assert.False(result);
        await using var verifyContext = CreateDbContext();
        Assert.Equal(1, await verifyContext.Blogposts.CountAsync());
    }
}
