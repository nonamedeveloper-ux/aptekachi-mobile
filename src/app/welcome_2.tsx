import { t } from '@/i18n';
import { artwork, palette } from '@/constants/design';
import { Image } from 'expo-image';

import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function WelcomeTwo() {
    const router = useRouter();
    const { width } = useWindowDimensions();
    const scale = Math.min(width / 354, 1.1);
    const visualWidth = Math.min(width - 48, 354 * scale);

    return (
        <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
            <ScrollView contentContainerStyle={styles.content}>
                <View style={[styles.visual, {
                    height: 330 * scale,
                    marginTop: 14 * scale,
                    width: visualWidth,
                }]}>
                    <Image
                        source={artwork.logo}
                        accessibilityLabel={t('Aptekachi logotipi')}
                        contentFit='contain'
                        style={[styles.logo, {
                            height: 80 * scale,
                            top: 28 * scale,
                            width: 80 * scale,
                        }]} />
                    <View style={[styles.circle, {
                        borderRadius: 145 * scale,
                        height: 290 * scale,
                        left: visualWidth / 2 - 145 * scale,
                        top: 42 * scale,
                        width: 290 * scale,
                    }]}>
                        <View style={[styles.womanCrop, {
                            height: 250 * scale,
                            width: 250 * scale,
                        }]}>
                            <Image
                                accessibilityLabel={t('Telefon ishlatayotgan ayol')}
                                source={require('../../assets/images/app/welcome-woman.png')}
                                style={[styles.woman, {
                                    height: 300 * scale,
                                    width: 300 * scale,
                                }]}
                                contentPosition={{ top: 0, left: '50%' }} 
                                contentFit='cover' />
                        </View>
                    </View>
                    <View style={[styles.reminderCard, {
                        bottom: -1 * scale,
                        borderRadius: 20 * scale,
                        paddingHorizontal: 20,
                        paddingVertical: 17,
                        width: Math.min(280, visualWidth - 16),
                    }]}>
                        <View style={[styles.checkBadge, {
                            top: -10 * scale,
                            borderRadius: 15 * scale,
                            height: 30 * scale,
                            right: -10 * scale,
                            width: 30 * scale,
                        }]}>
                            <Text style={styles.check}>✓</Text>
                        </View>
                        <Text style={styles.cardLabel}>{t('KUNLIK ESLATMA')}</Text>
                        <Text style={styles.cardText}>{t('Doringizni qabul qilish vaqti')}</Text>
                        <Text style={styles.cardTime}>{t('08:00 · Nonushtadan keyin')}</Text>
                    </View>
                </View>

                <View style={[styles.copy, { marginTop: 28 * scale }]}>
                    <Text style={styles.welcome}>{t('Xush kelibsiz!')}</Text>
                    <Text style={styles.heading}>{t('Sog‘lig‘ingiz uchun')}{`\n`}{t('har kuni yoningizda')}</Text>
                    <Text style={styles.description}>
                        {t('Retseptni skanerlash, dorilar jadvalini tuzish')}{`\n`}{t('va qabul vaqtini esdan chiqarmang.')}
                    </Text>
                </View>

                <View style={styles.actions}>
                    <Pressable
                        accessibilityRole='button'
                        accessibilityLabel={t('Boshlash')}
                        onPress={() => router.replace('/register')}
                        style={({ pressed }) => [styles.startButton, pressed && styles.pressed]}>
                        <Text style={styles.startButtonText}>{t('Boshlash →')}</Text>
                    </Pressable>
                    <Pressable
                        accessibilityRole='button'
                        accessibilityLabel={t('Kirish')}
                        onPress={() => router.replace('/login')}
                        hitSlop={10}>
                        <Text style={styles.login}>{t('Hisobingiz bormi?')}{' '}<Text style={styles.loginStrong}>{t('Kirish')}</Text></Text>
                    </Pressable>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: {
        flex: 1,
        backgroundColor: '#F7F9FC',
    },
    content: {
        flexGrow: 1,
        width: '100%',
        maxWidth: 480,
        alignSelf: 'center',
        paddingBottom: 24,
        alignItems: 'center',
        paddingHorizontal: 24,
    },
    visual: {
        alignItems: 'center',
        height: 330,
        justifyContent: 'flex-end',
        marginTop: 20,
        position: 'relative',
        width: '100%',
    },
    logo: {
        alignItems: 'center',
        justifyContent: 'center',
        height: 108,
        left: 0,
        position: 'absolute',
        top: 28,
        width: 108,
        zIndex: 4,
    },
    circle: {
        backgroundColor: '#E8F0FF',
        borderRadius: 145,
        height: 290,
        position: 'absolute',
        width: 290,
        overflow: 'hidden',
    },
    woman: {
        bottom: 0,
        top: 30,
        // position: 'absolute',
    },
    womanCrop: {
        alignItems: 'center',
        left: 22,
        overflow: 'hidden',
        position: 'absolute',
        top: 15,
        zIndex: 2,
    },
    checkBadge: {
        alignItems: 'center',
        backgroundColor: '#2DBB68',
        borderRadius: 15,
        height: 30,
        justifyContent: 'center',
        position: 'absolute',
        top: 0,
        right: -51,
        width: 30,
        zIndex: 5,
    },
    check: {
        color: '#fff',
        fontSize: 20,
        fontWeight: '700',
    },
    reminderCard: {
        backgroundColor: '#fff',
        borderRadius: 20,
        bottom: -1,
        left: 0,
        paddingHorizontal: 17,
        paddingVertical: 13,
        position: 'relative',
        width: 190,
        zIndex: 4,
    },
    cardLabel: {
        color: '#71829D',
        fontSize: 11,
        lineHeight: 16,
        fontWeight: '700',
        marginBottom: 9,
    },
    cardText: {
        color: '#263B5D',
        fontSize: 15,
        lineHeight: 21,
        fontWeight: '600',
    },
    cardTime: {
        color: '#8A9AB1',
        fontSize: 13,
        lineHeight: 19,
        marginTop: 8,
    },
    copy: {
        alignItems: 'center',
        marginTop: 28,
    },
    welcome: {
        color: palette.primary,
        fontSize: 30,
        fontWeight: '700',
        lineHeight: 31,
    },
    heading: {
        color: '#263B5D',
        fontSize: 25,
        fontWeight: '800',
        lineHeight: 31,
        marginTop: 2,
        textAlign: 'center',
    },
    description: {
        color: '#8190A7',
        fontSize: 14,
        lineHeight: 21,
        marginTop: 10,
        textAlign: 'center',
    },
    actions: {
        alignItems: 'center',
        marginTop: 28,
        width: '100%',
    },
    startButton: {
        alignItems: 'center',
        backgroundColor: palette.primary,
        borderRadius: 15,
        minHeight: 55,
        paddingVertical: 14,
        justifyContent: 'center',
        width: '100%',
    },
    pressed: {
        opacity: 0.8,
    },
    startButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
    login: {
        color: palette.primary,
        fontSize: 14,
        marginTop: 14,
    },
    loginStrong: {
        fontWeight: '700',
    },
    homeIndicator: {
        backgroundColor: '#5A6A81',
        borderRadius: 3,
        height: 4,
        marginBottom: 12,
        marginTop: 'auto',
        width: 80,
    },
});
