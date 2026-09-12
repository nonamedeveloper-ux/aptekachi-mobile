import { Redirect, useLocalSearchParams } from 'expo-router';

export default function Index() {
  const {
    fromAuth,
  } = useLocalSearchParams<{
    fromAuth?: string;
  }>();

  return <Redirect href={fromAuth ? '/home' : '/welcome'} />;
}
