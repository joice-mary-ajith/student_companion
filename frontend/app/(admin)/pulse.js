import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { Card, Badge, Button, SectionHeader } from '../../src/components/UIPrimitives';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuth } from '../../src/core/AuthContext';
import { apiRequest } from '../../src/core/api';

export default function AdminPulseScreen() {
  const { colors } = useTheme();
  const { token } = useAuth();
  const [pulse, setPulse] = useState({
    uptimeSeconds: 120,
    totalRequests: 48,
    avgLatencyMs: 18,
    memoryMb: 64,
    rabbitmq: 'demo',
  });

  const loadPulse = () => {
    if (!token) return;
    apiRequest('/admin/pulse', { token })
      .then((data) => setPulse(data))
      .catch(() => {});
  };

  useEffect(() => {
    loadPulse();
  }, [token]);

  return (
    <View style={{ gap: 16 }}>
      <SectionHeader
        title="Exam-Week Pulse & Observability"
        subtitle="Live BFF metrics scraped by Prometheus (/metrics) & visualized in Grafana"
        rightAction={
          <Button label="Refresh" icon="refresh" compact onPress={loadPulse} />
        }
      />

      <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap' }}>
        <Card style={{ flex: 1, minWidth: 160, gap: 4 }}>
          <Text style={{ color: colors.onSurfaceVariant, fontSize: 11, fontWeight: '600' }}>
            AVG BFF LATENCY
          </Text>
          <Text style={{ color: colors.success, fontSize: 24, fontWeight: '700' }}>
            {pulse.avgLatencyMs} ms
          </Text>
        </Card>

        <Card style={{ flex: 1, minWidth: 160, gap: 4 }}>
          <Text style={{ color: colors.onSurfaceVariant, fontSize: 11, fontWeight: '600' }}>
            TOTAL REQUESTS
          </Text>
          <Text style={{ color: colors.primary, fontSize: 24, fontWeight: '700' }}>
            {pulse.totalRequests}
          </Text>
        </Card>

        <Card style={{ flex: 1, minWidth: 160, gap: 4 }}>
          <Text style={{ color: colors.onSurfaceVariant, fontSize: 11, fontWeight: '600' }}>
            MEMORY RSS
          </Text>
          <Text style={{ color: colors.onSurface, fontSize: 24, fontWeight: '700' }}>
            {pulse.memoryMb} MB
          </Text>
        </Card>

        <Card style={{ flex: 1, minWidth: 160, gap: 4 }}>
          <Text style={{ color: colors.onSurfaceVariant, fontSize: 11, fontWeight: '600' }}>
            RABBITMQ BUS
          </Text>
          <Badge
            label={String(pulse.rabbitmq).toUpperCase()}
            tone={pulse.rabbitmq === 'up' ? 'success' : 'warning'}
          />
        </Card>
      </View>

      <Card elevated style={{ gap: 6 }}>
        <Text style={{ color: colors.onSurface, fontSize: 15, fontWeight: '700' }}>
          Alerting Rules Configured
        </Text>
        <Text style={{ color: colors.onSurfaceVariant, fontSize: 13 }}>
          • HighBffLatency: p95 latency &gt; 250ms over 1m triggers warning alert{'\n'}
          • HighErrorRate: 5xx rate spike &gt; 0.05/s over 30s triggers critical alert
        </Text>
      </Card>
    </View>
  );
}
