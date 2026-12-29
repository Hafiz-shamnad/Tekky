import 'api_client.dart';

class PostApi {
  static Future<List<dynamic>> getFeed() async =>
      ApiClient.read(await ApiClient.send("GET", "/api/posts"))["posts"];

  static Future<Map<String, dynamic>> createPost(String content) async =>
      ApiClient.read(
        await ApiClient.send("POST", "/api/posts", body: {"content": content}),
      );

  static Future<Map<String, dynamic>> toggleLike(String postId) async =>
      ApiClient.read(await ApiClient.send("POST", "/api/posts/$postId/like"));

  static Future<void> addComment(String postId, String content) async =>
      ApiClient.read(
        await ApiClient.send(
          "POST",
          "/api/comments/$postId",
          body: {"content": content},
        ),
      );

  static Future<bool> deletePost(String postId) async {
    final res = await ApiClient.send("DELETE", "/api/posts/$postId");
    return res.statusCode == 200;
  }
}
