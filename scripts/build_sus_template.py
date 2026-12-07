from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

wb = Workbook()
ws = wb.active
ws.title = 'SUS'

thin = Side(style='thin', color='D8D2C6')
border = Border(left=thin, right=thin, top=thin, bottom=thin)
head_fill = PatternFill('solid', fgColor='C2410C')
head_font = Font(name='Calibri', bold=True, color='FFFFFF', size=11)

headers = ['Участник'] + [f'Q{i}' for i in range(1, 11)] + ['SUS']
for c, h in enumerate(headers, 1):
    cell = ws.cell(row=1, column=c, value=h)
    cell.fill = head_fill
    cell.font = head_font
    cell.alignment = Alignment(horizontal='center', vertical='center')
    cell.border = border

for row in range(2, 12):
    left = ws.cell(row=row, column=1, value=row - 1)
    left.border = border
    left.alignment = Alignment(horizontal='center')
    for col in range(2, 12):
        cell = ws.cell(row=row, column=col)
        cell.border = border
        cell.alignment = Alignment(horizontal='center')
    formula = ('=IF(COUNT(B{r}:K{r})<10,"",'
               '((B{r}-1)+(5-C{r})+(D{r}-1)+(5-E{r})+(F{r}-1)+'
               '(5-G{r})+(H{r}-1)+(5-I{r})+(J{r}-1)+(5-K{r}))*2.5)').format(r=row)
    cell = ws.cell(row=row, column=12, value=formula)
    cell.border = border
    cell.alignment = Alignment(horizontal='center')
    cell.number_format = '0.0'

dv = DataValidation(type='whole', operator='between', formula1='1', formula2='5', allow_blank=True)
ws.add_data_validation(dv)
dv.add('B2:K11')

ws.column_dimensions['A'].width = 14
for col in range(2, 12):
    ws.column_dimensions[get_column_letter(col)].width = 6
ws.column_dimensions['L'].width = 10
ws.freeze_panes = 'B2'

ws2 = wb.create_sheet('Сценарии')
heads2 = ['Участник', 'Сценарий', 'Время, сек', 'Ошибки', 'Комментарий']
for c, h in enumerate(heads2, 1):
    cell = ws2.cell(row=1, column=c, value=h)
    cell.fill = head_fill
    cell.font = head_font
    cell.alignment = Alignment(horizontal='center', vertical='center')
    cell.border = border
for row in range(2, 12):
    for col in range(1, 6):
        cell = ws2.cell(row=row, column=col)
        cell.border = border
        cell.alignment = Alignment(vertical='center', wrap_text=True)
ws2.column_dimensions['A'].width = 12
ws2.column_dimensions['B'].width = 38
ws2.column_dimensions['C'].width = 12
ws2.column_dimensions['D'].width = 10
ws2.column_dimensions['E'].width = 30
ws2.freeze_panes = 'A2'

ws3 = wb.create_sheet('Итоги')
ws3['A1'] = 'Средний SUS'
ws3['B1'] = '=IFERROR(AVERAGE(SUS!L2:L11),"")'
ws3['B1'].number_format = '0.0'
ws3['A2'] = 'Среднее время, сек'
ws3['B2'] = '=IFERROR(AVERAGE(Сценарии!C2:C11),"")'
ws3['B2'].number_format = '0.0'
ws3['A3'] = 'Всего ошибок'
ws3['B3'] = '=SUM(Сценарии!D2:D11)'
ws3['A4'] = 'Интерпретация SUS'
ws3['B4'] = '=IF(B1="","",IF(B1>=80,"Хорошо",IF(B1>=68,"Приемлемо","Требует доработки")))'
ws3['A6'] = 'Шкала: 1 — полностью не согласен, 5 — полностью согласен.'
ws3['A7'] = 'SUS > 68 — приемлемо, > 80 — хорошо.'
ws3.column_dimensions['A'].width = 28
ws3.column_dimensions['B'].width = 24
for cell in ('A1', 'A2', 'A3', 'A4'):
    ws3[cell].font = Font(bold=True)
wb.save('docs/ux-sus-template.xlsx')
print('xlsx saved')

nl = chr(10)
lines = []
lines.append(nl)
lines.append(nl)
lines.append('## Эвристическая оценка (до пользовательского теста)')
lines.append(nl)
lines.append('До опроса проведена экспертиза по 10 эвристикам Нильсена. Она не заменяет тест с пользователями, но фиксирует очевидные проблемы.')
lines.append(nl)
lines.append(nl)
lines.append('| Проблема | Эвристика | Приоритет | Правка |')
lines.append(nl)
lines.append('| --- | --- | --- | --- |')
lines.append(nl)
lines.append('| Канбан перетаскивается только мышью | Гибкость и эффективность | Высокий | Добавить в карточку кнопку смены статуса |')
lines.append(nl)
lines.append('| Таблица админки плотная на 1366 px | Эстетика и минимализм | Средний | Скрыть второстепенные колонки, добавить горизонтальную прокрутку |')
lines.append(nl)
lines.append('| В каталоге нет поиска по названию | Гибкость | Средний | Добавить строку поиска рядом с фильтром |')
lines.append(nl)
lines.append('| На мобильном шапка занимает два ряда | Эстетика | Низкий | Свернуть пункты меню в «бургер» |')
lines.append(nl)
lines.append('| Нет подсказки при первом входе | Помощь и документация | Низкий | Показать короткий онбординг на главной |')
lines.append(nl)
with open('docs/ux-research.md', 'a', encoding='utf-8') as f:
    f.write(''.join(lines))
print('ux-research updated')
