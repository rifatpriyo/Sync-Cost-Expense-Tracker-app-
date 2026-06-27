import { TriangleAlert } from 'lucide-react-native';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

type Props = { children: React.ReactNode };
type State = { error: Error | null };

/**
 * Top-level error boundary. A render error shows a readable message + retry
 * instead of a dead/frozen screen (uses raw RN primitives so it works even if
 * theme/fonts failed to load).
 */
export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('App crashed:', error, info.componentStack);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: '#0E0E10',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 28,
        }}
      >
        <TriangleAlert size={44} color="#FF5E00" />
        <Text style={{ color: '#FFFFFF', fontSize: 20, fontWeight: '700', marginTop: 16 }}>
          Something went wrong
        </Text>
        <Text
          style={{ color: '#9A9AA0', fontSize: 14, textAlign: 'center', marginTop: 8, marginBottom: 24 }}
        >
          {error.message || 'An unexpected error occurred.'}
        </Text>
        <Pressable
          onPress={() => this.setState({ error: null })}
          style={{
            backgroundColor: '#FF5E00',
            paddingHorizontal: 28,
            paddingVertical: 14,
            borderRadius: 999,
          }}
        >
          <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Try again</Text>
        </Pressable>
      </View>
    );
  }
}
