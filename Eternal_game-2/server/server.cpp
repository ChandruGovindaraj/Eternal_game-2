/*
 * ═══════════════════════════════════════════════════════
 * ETERNAL GAME — C++ Local Game Server
 * Lightweight HTTP server for account management
 * Compile: g++ -o server server.cpp -lws2_32
 * ═══════════════════════════════════════════════════════
 */

#include <iostream>
#include <fstream>
#include <sstream>
#include <string>
#include <map>
#include <cstring>

#ifdef _WIN32
    #include <winsock2.h>
    #include <ws2tcpip.h>
    #pragma comment(lib, "ws2_32.lib")
#else
    #include <sys/socket.h>
    #include <netinet/in.h>
    #include <unistd.h>
    #define SOCKET int
    #define INVALID_SOCKET -1
    #define SOCKET_ERROR -1
    #define closesocket close
#endif

using namespace std;

const int PORT = 8888;
const string DATA_FILE = "accounts.txt";
const string SAVE_DIR = "saves/";

// Simple URL decode
string urlDecode(const string& str) {
    string result;
    for (size_t i = 0; i < str.size(); i++) {
        if (str[i] == '%' && i + 2 < str.size()) {
            int val;
            istringstream iss(str.substr(i + 1, 2));
            if (iss >> hex >> val) {
                result += static_cast<char>(val);
                i += 2;
            }
        } else if (str[i] == '+') {
            result += ' ';
        } else {
            result += str[i];
        }
    }
    return result;
}

// Parse query string
map<string, string> parseQuery(const string& query) {
    map<string, string> params;
    istringstream stream(query);
    string pair;
    while (getline(stream, pair, '&')) {
        size_t eq = pair.find('=');
        if (eq != string::npos) {
            params[urlDecode(pair.substr(0, eq))] = urlDecode(pair.substr(eq + 1));
        }
    }
    return params;
}

// Load accounts
map<string, string> loadAccounts() {
    map<string, string> accounts;
    ifstream file(DATA_FILE);
    if (file.is_open()) {
        string line;
        while (getline(file, line)) {
            size_t sep = line.find(':');
            if (sep != string::npos) {
                accounts[line.substr(0, sep)] = line.substr(sep + 1);
            }
        }
        file.close();
    }
    return accounts;
}

// Save accounts
void saveAccounts(const map<string, string>& accounts) {
    ofstream file(DATA_FILE);
    for (auto& pair : accounts) {
        file << pair.first << ":" << pair.second << endl;
    }
    file.close();
}

// Send HTTP response
void sendResponse(SOCKET client, int code, const string& body) {
    string status = (code == 200) ? "200 OK" : "400 Bad Request";
    string response =
        "HTTP/1.1 " + status + "\r\n"
        "Content-Type: application/json\r\n"
        "Access-Control-Allow-Origin: *\r\n"
        "Access-Control-Allow-Methods: GET, POST, OPTIONS\r\n"
        "Access-Control-Allow-Headers: Content-Type\r\n"
        "Content-Length: " + to_string(body.size()) + "\r\n"
        "\r\n" + body;

    send(client, response.c_str(), (int)response.size(), 0);
}

// Handle request
void handleRequest(SOCKET client, const string& request) {
    // Parse first line
    istringstream reqStream(request);
    string method, path, version;
    reqStream >> method >> path >> version;

    // Handle CORS preflight
    if (method == "OPTIONS") {
        sendResponse(client, 200, "{}");
        return;
    }

    // Extract query params from URL
    string queryStr = "";
    size_t qmark = path.find('?');
    if (qmark != string::npos) {
        queryStr = path.substr(qmark + 1);
        path = path.substr(0, qmark);
    }

    // Also parse POST body
    size_t bodyStart = request.find("\r\n\r\n");
    if (bodyStart != string::npos && method == "POST") {
        queryStr = request.substr(bodyStart + 4);
    }

    auto params = parseQuery(queryStr);

    cout << "[" << method << "] " << path << endl;

    // ─── Routes ───

    if (path == "/register") {
        string user = params["username"];
        string pass = params["password"];

        if (user.empty() || pass.empty()) {
            sendResponse(client, 400, "{\"error\":\"Missing username or password\"}");
            return;
        }

        auto accounts = loadAccounts();
        if (accounts.find(user) != accounts.end()) {
            sendResponse(client, 400, "{\"error\":\"Username already exists\"}");
            return;
        }

        accounts[user] = pass;
        saveAccounts(accounts);
        sendResponse(client, 200, "{\"success\":true,\"message\":\"Account created\"}");
    }
    else if (path == "/login") {
        string user = params["username"];
        string pass = params["password"];

        auto accounts = loadAccounts();
        auto it = accounts.find(user);

        if (it == accounts.end() || it->second != pass) {
            sendResponse(client, 400, "{\"error\":\"Invalid credentials\"}");
            return;
        }

        sendResponse(client, 200, "{\"success\":true,\"message\":\"Welcome back, warrior\"}");
    }
    else if (path == "/save") {
        string user = params["username"];
        string data = params["data"];

        if (user.empty()) {
            sendResponse(client, 400, "{\"error\":\"Missing username\"}");
            return;
        }

        ofstream file(SAVE_DIR + user + ".json");
        file << data;
        file.close();

        sendResponse(client, 200, "{\"success\":true}");
    }
    else if (path == "/load") {
        string user = params["username"];

        ifstream file(SAVE_DIR + user + ".json");
        if (!file.is_open()) {
            sendResponse(client, 200, "{\"data\":null}");
            return;
        }

        stringstream buffer;
        buffer << file.rdbuf();
        sendResponse(client, 200, "{\"data\":" + buffer.str() + "}");
    }
    else if (path == "/status") {
        sendResponse(client, 200, "{\"status\":\"Eternal Game Server Running\",\"port\":" + to_string(PORT) + "}");
    }
    else {
        sendResponse(client, 400, "{\"error\":\"Unknown endpoint\"}");
    }
}

int main() {
    cout << "══════════════════════════════════════════" << endl;
    cout << "  ETERNAL GAME — Local Server" << endl;
    cout << "  Port: " << PORT << endl;
    cout << "══════════════════════════════════════════" << endl;

#ifdef _WIN32
    WSADATA wsaData;
    if (WSAStartup(MAKEWORD(2, 2), &wsaData) != 0) {
        cerr << "WSAStartup failed" << endl;
        return 1;
    }
#endif

    // Create saves directory
#ifdef _WIN32
    system("mkdir saves 2>nul");
#else
    system("mkdir -p saves");
#endif

    SOCKET serverSock = socket(AF_INET, SOCK_STREAM, IPPROTO_TCP);
    if (serverSock == INVALID_SOCKET) {
        cerr << "Socket creation failed" << endl;
        return 1;
    }

    // Allow port reuse
    int opt = 1;
    setsockopt(serverSock, SOL_SOCKET, SO_REUSEADDR, (const char*)&opt, sizeof(opt));

    struct sockaddr_in addr;
    addr.sin_family = AF_INET;
    addr.sin_addr.s_addr = INADDR_ANY;
    addr.sin_port = htons(PORT);

    if (bind(serverSock, (struct sockaddr*)&addr, sizeof(addr)) == SOCKET_ERROR) {
        cerr << "Bind failed on port " << PORT << endl;
        closesocket(serverSock);
        return 1;
    }

    if (listen(serverSock, 10) == SOCKET_ERROR) {
        cerr << "Listen failed" << endl;
        closesocket(serverSock);
        return 1;
    }

    cout << "Server listening on http://localhost:" << PORT << endl;
    cout << "Endpoints: /register, /login, /save, /load, /status" << endl;
    cout << "Press Ctrl+C to stop." << endl << endl;

    while (true) {
        struct sockaddr_in clientAddr;
        int clientLen = sizeof(clientAddr);
        SOCKET clientSock = accept(serverSock, (struct sockaddr*)&clientAddr, &clientLen);

        if (clientSock == INVALID_SOCKET) continue;

        char buffer[4096] = {0};
        int bytesRead = recv(clientSock, buffer, sizeof(buffer) - 1, 0);

        if (bytesRead > 0) {
            string request(buffer, bytesRead);
            handleRequest(clientSock, request);
        }

        closesocket(clientSock);
    }

#ifdef _WIN32
    WSACleanup();
#endif

    return 0;
}
