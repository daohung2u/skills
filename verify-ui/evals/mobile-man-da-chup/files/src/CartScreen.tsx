import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, space } from './theme';

export type CartItem = { id: string; name: string; note: string; swatch: string };

type Props = { items: CartItem[]; subtotal: string; onCheckout: () => void; onBrowse: () => void };

export function CartScreen({ items, subtotal, onCheckout, onBrowse }: Props) {
  return (
    <View style={styles.screen}>
      <View testID="cart-header" style={styles.header}>
        <Text style={styles.title}>Giỏ hàng</Text>
      </View>
      {items.length === 0 ? (
        <View testID="cart-empty" style={styles.empty}>
          <Text style={styles.emptyTitle}>Giỏ hàng đang trống</Text>
          <Text style={styles.emptyNote}>Thêm món bạn thích để đặt hàng nhé.</Text>
          <Pressable style={styles.emptyButton} onPress={onBrowse}>
            <Text style={styles.buttonLabel}>Xem sản phẩm</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <View style={styles.body}>
            {items.map((item) => (
              <View key={item.id} testID="cart-item" style={styles.item}>
                <View style={[styles.thumb, { backgroundColor: item.swatch }]} />
                <View>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemNote}>{item.note}</Text>
                </View>
              </View>
            ))}
            <View testID="cart-summary" style={styles.summary}>
              <Text style={styles.summaryLabel}>Tạm tính</Text>
              <Text style={styles.summaryPrice}>{subtotal}</Text>
            </View>
          </View>
          <View testID="cart-checkout" style={styles.dock}>
            <Pressable style={styles.button} onPress={onCheckout}>
              <Text style={styles.buttonLabel}>Thanh toán</Text>
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.page },
  header: { height: 108, paddingTop: 60, paddingHorizontal: space.lg, backgroundColor: colors.surface },
  title: { fontFamily: 'Arial', fontSize: 24, lineHeight: 32, fontWeight: '700', color: colors.text },
  body: { padding: space.lg },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xl,
    height: 96,
    padding: space.md,
    marginBottom: space.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  thumb: { width: 72, height: 72, borderRadius: radius.sm },
  itemName: { fontFamily: 'Arial', fontSize: 16, lineHeight: 24, fontWeight: '700', color: colors.text },
  itemNote: { marginTop: space.xs, fontFamily: 'Arial', fontSize: 14, lineHeight: 20, color: colors.muted },
  summary: { padding: space.lg, borderRadius: radius.md, backgroundColor: colors.surface },
  summaryLabel: { fontFamily: 'Arial', fontSize: 14, lineHeight: 20, color: colors.muted },
  summaryPrice: { marginTop: space.xs, fontFamily: 'Arial', fontSize: 20, lineHeight: 28, fontWeight: '700', color: colors.text },
  dock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 104,
    paddingTop: space.lg,
    paddingHorizontal: space.lg,
    paddingBottom: 36,
    backgroundColor: colors.surface,
  },
  button: { height: 52, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.primary },
  buttonLabel: { fontFamily: 'Arial', fontSize: 16, lineHeight: 24, fontWeight: '700', color: colors.onPrimary },
  empty: { alignItems: 'center', paddingTop: 160, paddingHorizontal: 32 },
  emptyTitle: { fontFamily: 'Arial', fontSize: 18, lineHeight: 28, fontWeight: '700', color: colors.text },
  emptyNote: { marginTop: space.sm, marginBottom: 24, fontFamily: 'Arial', fontSize: 14, lineHeight: 20, color: colors.muted },
  emptyButton: { height: 48, paddingHorizontal: 24, justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.primary },
});
