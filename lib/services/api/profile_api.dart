import 'dart:convert';
import 'package:http/http.dart' as http;
import 'api_client.dart';

class ProfileApi {
  static Future<Map<String, dynamic>> getMyProfile() async =>
      ApiClient.read(await ApiClient.send("GET", "/api/profile/me"));

  static Future<Map<String, dynamic>> updateProfile({
    String? username,
    String? name,
    String? avatarUrl,
    String? bio,
  }) async {
    final body = {
      if (username != null) "username": username,
      if (name != null) "name": name,
      if (avatarUrl != null) "avatarUrl": avatarUrl,
      if (bio != null) "bio": bio,
    };
    return ApiClient.read(
      await ApiClient.send("PUT", "/api/profile", body: body),
    );
  }

  static Future<bool> checkUsernameAvailability(String username) async {
    final name = Uri.encodeQueryComponent(username);
    final res = await http.get(
      Uri.parse("${ApiClient.baseUrl}/api/auth/check-username?username=$name"),
    );
    return jsonDecode(res.body)["available"] == true;
  }
}
