from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.http import JsonResponse
from django.views.decorators.http import require_GET, require_POST, require_http_methods
from django.db import IntegrityError
import json

from .models import Unit

def user_login(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            username = data.get('username')
            password = data.get('password')
            user = authenticate(request, username=username, password=password)
            if user is not None:
                login(request, user)
                return JsonResponse({'success': True})
            else:
                return JsonResponse({'success': False, 'message': '用户名或密码错误'})
        except Exception as e:
            return JsonResponse({'success': False, 'message': str(e)})
    return render(request, 'login.html')

def user_logout(request):
    logout(request)
    return redirect('login')

@login_required
def dashboard(request):
    return render(request, 'dashboard.html', {'title': '仪表盘', 'page_name': 'dashboard'})

@login_required
def menu_page(request, page_name):
    titles = {
        'goods-entry': '货物入库',
        'category-management': '品类管理',
        'variety-management': '品种管理',
        'query-export': '查询导出',
        'daily-report': '每日报表',
        'warning': '预警',
        'approval': '审批区域',
        'attendance-staff': '考勤人员管理',
        'outbound-staff': '出库人员管理',
    }
    title = titles.get(page_name, '页面')
    return render(request, 'pages/dev.html', {'title': title, 'page_name': page_name})


@login_required
def unit_management_page(request):
    return render(request, 'pages/unit_management.html', {
        'title': '单位管理',
        'page_name': 'unit-management',
    })


@login_required
@require_GET
def unit_list_api(request):
    units = Unit.objects.all()
    data = [
        {'id': u.id, 'name': u.name, 'created_at': u.created_at.strftime('%Y-%m-%d %H:%M:%S')}
        for u in units
    ]
    return JsonResponse({'success': True, 'data': data})


@login_required
@require_POST
def unit_create_api(request):
    try:
        data = json.loads(request.body)
        name = (data.get('name') or '').strip()
        if not name:
            return JsonResponse({'success': False, 'message': '单位名称不能为空'}, status=400)
        unit = Unit.objects.create(name=name)
        return JsonResponse({
            'success': True,
            'data': {
                'id': unit.id,
                'name': unit.name,
                'created_at': unit.created_at.strftime('%Y-%m-%d %H:%M:%S'),
            },
        })
    except IntegrityError:
        return JsonResponse({'success': False, 'message': '该单位名称已存在，请勿重复添加'}, status=400)
    except Exception as e:
        return JsonResponse({'success': False, 'message': f'新增失败：{str(e)}'}, status=400)


@login_required
@require_http_methods(['DELETE'])
def unit_delete_api(request, pk):
    unit = get_object_or_404(Unit, pk=pk)
    unit.delete()
    return JsonResponse({'success': True, 'message': '删除成功'})
