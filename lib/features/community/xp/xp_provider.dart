import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../services/api/xp_api.dart';

final xpClaimProvider = FutureProvider.autoDispose<Map<String, dynamic>>(
  (ref) => XpApi.claimDaily(),
);
