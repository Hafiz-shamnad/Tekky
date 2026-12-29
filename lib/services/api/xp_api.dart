import 'api_client.dart';

class XpApi {
  static Future<Map<String, dynamic>> claimDaily() async =>
      ApiClient.read(await ApiClient.send("POST", "/api/xp/claim-daily"));
}
