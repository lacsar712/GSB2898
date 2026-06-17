from django.db import models


class Unit(models.Model):
    name = models.CharField(
        max_length=50,
        unique=True,
        verbose_name='单位名称',
        error_messages={
            'unique': '单位名称已存在',
            'blank': '单位名称不能为空',
            'null': '单位名称不能为空',
        }
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='创建时间')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='更新时间')

    class Meta:
        db_table = 'warehouse_unit'
        verbose_name = '单位'
        verbose_name_plural = '单位管理'
        ordering = ['-created_at']

    def __str__(self):
        return self.name
