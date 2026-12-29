import 'dart:convert';
import 'package:http/http.dart' as http;
import '../storage/secure_storage.dart';
import 'auth_api.dart';

class ApiClient {
  /// Set another server with --dart-define=API_URL=https://...
  static const baseUrl = String.fromEnvironment(
    "API_URL",
    defaultValue: "http://localhost:5000",
  );

  static Future<bool>? _refreshing;

  /// Sends a request as the signed-in user. When the short-lived access token
  /// has expired, it gets a new one and tries once more.
  static Future<http.Response> send(
    String method,
    String path, {
    Object? body,
  }) async {
    var res = await _attempt(method, path, body);
    if (res.statusCode == 401) {
      // A refresh token works only once, so requests share one refresh
      final refreshed = await (_refreshing ??= AuthApi.refreshAccessToken()
          .whenComplete(() => _refreshing = null));
      if (refreshed) res = await _attempt(method, path, body);
    }
    return res;
  }

  static Future<http.Response> _attempt(
    String method,
    String path,
    Object? body,
  ) async {
    final token = await SecureStorage.getAccessToken();
    final req = http.Request(method, Uri.parse("$baseUrl$path"));
    if (token != null) req.headers["Authorization"] = "Bearer $token";
    if (body != null) {
      req.headers["Content-Type"] = "application/json";
      req.body = jsonEncode(body);
    }
    return http.Response.fromStream(await http.Client().send(req));
  }

  /// The answer's JSON, or an exception with the server's message.
  static Map<String, dynamic> read(http.Response res) {
    final data = jsonDecode(res.body) as Map<String, dynamic>;
    if (res.statusCode >= 400) {
      throw Exception(data["message"] ?? data["error"] ?? "Request failed");
    }
    return data;
  }
}
