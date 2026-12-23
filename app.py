from flask import Flask, jsonify, request
from analytics import get_analytics
import os
from dotenv import load_dotenv
load_dotenv()
app=Flask(__name__)
API_KEY=os.getenv('ANALYTICS_API_KEY','replace-with-a-long-random-key')
@app.get('/health')
def health(): return jsonify({'success':True,'service':'FoodShare analytics'})
@app.get('/stats')
def stats():
    if request.headers.get('X-API-Key') != API_KEY: return jsonify({'success':False,'message':'Unauthorized'}),401
    try: return jsonify({'success':True,'analytics':get_analytics()})
    except Exception as exc:
        app.logger.exception('Analytics failed')
        return jsonify({'success':False,'message':'Analytics database query failed'}),500
if __name__=='__main__': app.run(host='127.0.0.1',port=5055,debug=False)
