from django.shortcuts import render, redirect
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.http import JsonResponse
from django.db import IntegrityError
from .models import Unit
import json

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
        'unit-management': '单位管理',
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
        'page_name': 'unit-management'
    })


@login_required
def unit_list(request):
    units = Unit.objects.all().order_by('-created_at')
    data = [
        {
            'id': unit.id,
            'name': unit.name,
            'created_at': unit.created_at.strftime('%Y-%m-%d %H:%M:%S')
        }
        for unit in units
    ]
    return JsonResponse({'success': True, 'data': data})


@login_required
def unit_create(request):
    if request.method != 'POST':
        return JsonResponse({'success': False, 'message': '请求方法不支持'}, status=405)

    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'success': False, 'message': '请求数据格式错误'}, status=400)

    name = data.get('name', '').strip()

    if not name:
        return JsonResponse({'success': False, 'message': '单位名称不能为空'}, status=400)

    if len(name) > 50:
        return JsonResponse({'success': False, 'message': '单位名称长度不能超过50个字符'}, status=400)

    try:
        unit = Unit.objects.create(name=name)
        return JsonResponse({
            'success': True,
            'message': '单位创建成功',
            'data': {
                'id': unit.id,
                'name': unit.name,
                'created_at': unit.created_at.strftime('%Y-%m-%d %H:%M:%S')
            }
        })
    except IntegrityError:
        return JsonResponse({'success': False, 'message': '单位名称已存在，请使用其他名称'}, status=400)


@login_required
def unit_delete(request, unit_id):
    if request.method != 'DELETE':
        return JsonResponse({'success': False, 'message': '请求方法不支持'}, status=405)

    try:
        unit = Unit.objects.get(id=unit_id)
        unit.delete()
        return JsonResponse({'success': True, 'message': '单位删除成功'})
    except Unit.DoesNotExist:
        return JsonResponse({'success': False, 'message': '单位不存在'}, status=404)
