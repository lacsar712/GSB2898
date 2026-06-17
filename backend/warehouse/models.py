from django.db import models


class Unit(models.Model):
    name = models.CharField('单位名称', max_length=100, unique=True)
    created_at = models.DateTimeField('创建时间', auto_now_add=True)

    class Meta:
        verbose_name = '单位'
        verbose_name_plural = '单位'
        ordering = ['-id']

    def __str__(self):
        return self.name
