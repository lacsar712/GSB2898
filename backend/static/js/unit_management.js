(function () {
    const tbody = document.getElementById('unit-tbody');
    const form = document.getElementById('unit-form');
    const nameInput = document.getElementById('unit-name');
    const csrfToken = document.querySelector('[name=csrfmiddlewaretoken]').value;

    function getHeaders() {
        return {
            'Content-Type': 'application/json',
            'X-CSRFToken': csrfToken,
        };
    }

    function renderRows(units) {
        if (units.length === 0) {
            tbody.innerHTML = '<tr class="empty-row"><td colspan="4">暂无数据</td></tr>';
            return;
        }
        tbody.innerHTML = units
            .map(function (u, i) {
                return (
                    '<tr data-id="' + u.id + '">' +
                    '<td>' + (i + 1) + '</td>' +
                    '<td>' + escapeHtml(u.name) + '</td>' +
                    '<td>' + u.created_at + '</td>' +
                    '<td><button class="btn-delete" onclick="UnitManagement.del(' + u.id + ')">删除</button></td>' +
                    '</tr>'
                );
            })
            .join('');
    }

    function escapeHtml(text) {
        var div = document.createElement('div');
        div.appendChild(document.createTextNode(text));
        return div.innerHTML;
    }

    function loadUnits() {
        UI.showLoader();
        fetch('/api/units/', { headers: getHeaders() })
            .then(function (res) { return res.json(); })
            .then(function (data) {
                UI.hideLoader();
                if (data.success) {
                    renderRows(data.data);
                } else {
                    UI.toast(data.message || '加载单位列表失败', 'error');
                }
            })
            .catch(function () {
                UI.hideLoader();
                UI.toast('网络连接异常', 'error');
            });
    }

    function createUnit(name) {
        UI.showLoader();
        fetch('/api/units/create/', {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({ name: name }),
        })
            .then(function (res) { return res.json(); })
            .then(function (data) {
                UI.hideLoader();
                if (data.success) {
                    UI.toast('单位添加成功');
                    nameInput.value = '';
                    loadUnits();
                } else {
                    UI.toast(data.message || '添加失败', 'error');
                }
            })
            .catch(function () {
                UI.hideLoader();
                UI.toast('网络连接异常', 'error');
            });
    }

    function deleteUnit(id) {
        UI.confirm('删除确认', '确定要删除该单位吗？此操作不可撤销。', function () {
            UI.showLoader();
            fetch('/api/units/' + id + '/delete/', {
                method: 'DELETE',
                headers: getHeaders(),
            })
                .then(function (res) { return res.json(); })
                .then(function (data) {
                    UI.hideLoader();
                    if (data.success) {
                        UI.toast('删除成功');
                        loadUnits();
                    } else {
                        UI.toast(data.message || '删除失败', 'error');
                    }
                })
                .catch(function () {
                    UI.hideLoader();
                    UI.toast('网络连接异常', 'error');
                });
        });
    }

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        var name = nameInput.value.trim();
        if (!name) {
            UI.toast('请输入单位名称', 'error');
            nameInput.focus();
            return;
        }
        createUnit(name);
    });

    window.UnitManagement = { del: deleteUnit };

    loadUnits();
})();
