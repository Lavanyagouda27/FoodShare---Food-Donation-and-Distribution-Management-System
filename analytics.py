import os
import mysql.connector
from dotenv import load_dotenv
load_dotenv()
def get_analytics():
    db=mysql.connector.connect(host=os.getenv('DB_HOST','127.0.0.1'),port=int(os.getenv('DB_PORT','3306')),user=os.getenv('DB_USER','foodshare_user'),password=os.getenv('DB_PASSWORD',''),database=os.getenv('DB_NAME','foodshare_db'))
    cur=db.cursor(dictionary=True)
    cur.execute("SELECT DATE_FORMAT(created_at,'%Y-%m') AS month, COUNT(*) AS donations FROM donations GROUP BY DATE_FORMAT(created_at,'%Y-%m') ORDER BY month DESC LIMIT 12")
    monthly=list(reversed(cur.fetchall()))
    cur.execute("SELECT category, COUNT(*) AS count, ROUND(SUM(quantity),2) AS quantity FROM donations GROUP BY category ORDER BY count DESC")
    categories=cur.fetchall()
    cur.execute("SELECT status,COUNT(*) AS count FROM food_requests GROUP BY status")
    requests=cur.fetchall()
    cur.execute("SELECT COUNT(*) AS expired_count FROM donations WHERE expiry_date<CURDATE() AND status='available'")
    expired=cur.fetchone()['expired_count']
    cur.close();db.close()
    total=sum(int(x['donations']) for x in monthly)
    return {'monthly_donations':monthly,'category_breakdown':categories,'request_status':requests,'expired_listings':int(expired),'donations_in_last_12_months':total,'note':'Descriptive analytics from recorded donation data; not a food-safety assessment or guaranteed prediction.'}
