import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient
import main


class TerrainAvailabilityTests(unittest.TestCase):
    client = TestClient(main.app)
    headers = {'Authorization': 'Bearer test-service-token-at-least-24-chars'}
    inputs = dict(elevation=0, slope=0, temperature=0, humidity=0, rainfall=0,
                  wind_speed=0, earthquake_activity=0, historical_incidents=0,
                  terrain_type='mixed')

    def test_missing_model(self):
        with patch.object(main, 'ML_SERVICE_TOKEN', 'test-service-token-at-least-24-chars'), patch.object(main, 'model', None):
            self.assertEqual(self.client.get('/health', headers=self.headers).status_code, 503)
            result = self.client.post('/predict-risk', json=self.inputs, headers=self.headers)
            self.assertEqual(result.status_code, 503)
            self.assertNotIn('risk_score', result.json())

    def test_missing_or_unknown_inputs(self):
        with patch.object(main, 'ML_SERVICE_TOKEN', 'test-service-token-at-least-24-chars'):
            for payload in ({}, {**self.inputs, 'terrain_type': 'unknown'}):
                self.assertEqual(self.client.post('/predict-risk', json=payload, headers=self.headers).status_code, 422)

    def test_valid_zeroes(self):
        class Tree:
            def predict(self, features):
                return [17.0]

        model = Tree()
        model.estimators_ = [Tree()]
        with patch.object(main, 'ML_SERVICE_TOKEN', 'test-service-token-at-least-24-chars'), patch.object(main, 'model', model):
            result = self.client.post('/predict-risk', json=self.inputs, headers=self.headers)
            self.assertEqual(result.status_code, 200)
            self.assertEqual(result.json()['risk_score'], 17)

    def test_service_authentication(self):
        with patch.object(main, 'ML_SERVICE_TOKEN', 'test-service-token-at-least-24-chars'):
            self.assertEqual(self.client.get('/health').status_code, 401)
            self.assertEqual(self.client.get('/health', headers={'Authorization': 'Bearer wrong'}).status_code, 401)

    def test_unconfigured_authentication_fails_closed(self):
        with patch.object(main, 'ML_SERVICE_TOKEN', None):
            self.assertEqual(self.client.get('/health', headers=self.headers).status_code, 503)
