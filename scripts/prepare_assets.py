"""Read the supplied workbook and prepare portfolio assets without changing originals."""
import json
from pathlib import Path
from openpyxl import load_workbook
from PIL import Image, ImageOps
from shutil import copyfile

ROOT = Path(__file__).resolve().parents[1]
DOWNLOADS = Path('C:/Users/DELL/Downloads')
source = DOWNLOADS / 'DSN_Bootcamp_Green_Dashboard_With_Icons.xlsx'
workbook = load_workbook(source, data_only=True, read_only=True)
sheet = workbook['Cleaned_Data']
values = list(sheet.values)
headers = values[0]
records = [dict(zip(headers, row)) for row in values[1:] if row[0] is not None]
rows = []
for record in records:
    rows.append({
        'id': str(record['Transaction_ID']),
        'date': record['Date'].strftime('%Y-%m-%d'),
        'state': record['State_Clean'],
        'channel': record['Channel'],
        'category': record['Category_Clean'],
        'product': record['Product'],
        'customer': record['Customer_Type'],
        'units': record['Units'],
        'revenue': record['Calculated_Revenue_NGN'],
        'reportedRevenue': record['Revenue_Reported_NGN'],
        'cost': record['Total_Cost_NGN'],
        'profit': record['Gross_Profit_NGN'],
        'returned': bool(record['Returned']),
        'discount': record['Discount_Pct'],
    })
    expected = record['Units'] * record['Unit_Price_NGN'] * (1 - record['Discount_Pct'])
    assert abs(record['Calculated_Revenue_NGN'] - expected) < .01, record['Transaction_ID']
    assert abs(record['Gross_Profit_NGN'] - (expected - record['Total_Cost_NGN'])) < .01
assert len(rows) == len({r['id'] for r in rows})
payload = {
    'source': source.name,
    'sheet': 'Cleaned_Data',
    'rawCount': sum(1 for row in workbook['Raw_Data'].iter_rows(min_row=2, values_only=True) if row[0] is not None),
    'rows': rows,
}
(ROOT / 'src/data/bootcampSalesData.json').write_text(json.dumps(payload, separators=(',', ':')), encoding='utf-8')
copyfile(source, ROOT / 'public/assets/dsn-bootcamp-dashboard.xlsx')
for number in ['1078', '1075', '1074']:
    with Image.open(DOWNLOADS / f'IMG_{number}.jpg') as original:
        photo = ImageOps.exif_transpose(original).convert('RGB')
        photo.thumbnail((1800, 1300), Image.Resampling.LANCZOS)
        photo.save(ROOT / f'public/assets/hackathon-{number}.webp', quality=85, method=6)
print(json.dumps({
    'records': len(rows), 'raw_records': payload['rawCount'],
    'revenue': sum(r['revenue'] for r in rows),
    'profit': sum(r['profit'] for r in rows),
    'returns': sum(r['returned'] for r in rows),
    'states': sorted({r['state'] for r in rows}),
    'channels': sorted({r['channel'] for r in rows}),
    'date_range': [min(r['date'] for r in rows), max(r['date'] for r in rows)],
}, indent=2))
