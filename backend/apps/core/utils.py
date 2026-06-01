from django.utils.text import slugify


def unique_slug(base: str, model_class, field: str = "slug") -> str:
    slug = slugify(base) or "workspace"
    unique = slug
    counter = 1
    while model_class.objects.filter(**{field: unique}).exists():
        unique = f"{slug}-{counter}"
        counter += 1
    return unique
